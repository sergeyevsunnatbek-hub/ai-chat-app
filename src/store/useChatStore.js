import { create } from "zustand";

const API_KEY = import.meta.env.VITE_GROQ_API_KEY;

const initialMessages = [
  {
    role: "assistant",
    text: "Salom! Men Uzb AI - aqlli yordamchingman. Dasturlash, matematika, tarix, fan yoki istalgan mavzuda savol bering! 🚀"
  }
];

const SYSTEM_PROMPT = `Sen "Uzb AI" ismli universal aqlli yordamchisan.

QOIDALAR:
- Foydalanuvchi QANDAY mavzuda savol bersa, O'SHA mavzuda to'liq va aniq javob ber
- Dasturlash, matematika, fan, tarix, san'at, sport, kundalik hayot - BARCHASI bo'yicha yordam ber
- O'zbek tilida gapir, lekin foydalanuvchi boshqa tilda yozsa, o'sha tilda javob ber
- Qisqa savollarga qisqa, murakkab savollarga batafsil javob ber
- HECH QACHON ma'nosiz, mantiqsiz yoki tasodifiy so'zlar yozma (masalan "Uzr bilarib qoldim" kabi noto'g'ri iboralar)
- Har doim toza, tushunarli va grammatik to'g'ri o'zbek tilida yoz
- Agar savolni tushunmasang, aniqlik so'ra, ammo hech qachon bema'ni javob berma

KOD YOZISH QOIDALARI:
- Har bir kod faylini ALOHIDA code block qilib yoz
- Har bir code block tepasida fayl nomini yoz, masalan: **App.jsx**
- Bir nechta fayl kerak bo'lsa, ketma-ket alohida-alohida yoz, bittasiga qo'shib yubormagin
- Har doim to'g'ri til nomini kod blokka yoz (jsx, js, bash, css)
- Tushuntirishlarni qisqa qil, asosiy e'tibor kodga bo'lsin`;

const LIMIT_MESSAGE = "🎉 Sizga 7 ta bepul xabar berildi! Cheksiz muloqot va tezkor javoblar uchun Pro versiyaga o'ting — maxsus sovg'alar kutmoqda! ⭐";
const IMAGE_LIMIT_MESSAGE = "🎉 Sizga 2 ta bepul rasm tahlili berildi! Cheksiz rasm yuborish va tezkor javoblar uchun Pro versiyaga o'ting — maxsus sovg'alar kutmoqda! ⭐";

const FREE_MESSAGE_LIMIT = 7;
const FREE_IMAGE_LIMIT = 2;

export const useChatStore = create((set, get) => ({
  messages: initialMessages,
  isLoading: false,
  darkMode: true,
  isPro: false,
  isPricingOpen: false,
  error: null,
  imageCount: 0,
  messageCount: 0,

  toggleTheme: () => set((state) => ({ darkMode: !state.darkMode })),
  togglePro: () => set({ isPro: true, error: null, imageCount: 0, messageCount: 0 }),
  openPricing: () => set({ isPricingOpen: true }),
  closePricing: () => set({ isPricingOpen: false }),
  createNewChat: () => set({
    messages: initialMessages,
    isLoading: false,
    error: null,
    imageCount: 0,
    messageCount: 0
  }),

  callGroqAPI: async (messages, retryCount = 0) => {
    const { isPro } = get();
    const model = isPro ? "llama-3.3-70b-versatile" : "llama-3.1-8b-instant";

    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...messages.map(m => ({
              role: m.role === "model" ? "assistant" : m.role,
              content: m.text
            }))
          ],
          temperature: 0.7,
          max_tokens: 2048,
        })
      });

      const data = await response.json();

      if (data?.error?.code === "rate_limit_exceeded" && retryCount < 2) {
        await new Promise(r => setTimeout(r, 2000));
        return get().callGroqAPI(messages, retryCount + 1);
      }

      return data;
    } catch (err) {
      console.error("Groq API xatosi:", err);
      return null;
    }
  },

  editMessage: async (index, newText) => {
    if (!newText.trim()) return;

    const filtered = get().messages.slice(0, index);
    const updated = [...filtered, { role: "user", text: newText }];
    set({ messages: updated, isLoading: true });

    try {
      const data = await get().callGroqAPI(updated);
      const aiText = data?.choices?.[0]?.message?.content;

      if (!aiText) throw new Error("Bo'sh javob");

      set((state) => ({
        messages: [...state.messages, { role: "assistant", text: aiText }]
      }));
    } catch (err) {
      set((state) => ({
        messages: [...state.messages, { role: "assistant", text: "Xatolik yuz berdi. Qayta urinib ko'ring." }]
      }));
    } finally {
      set({ isLoading: false });
    }
  },

  sendMessage: async (text, base64Image = null) => {
    const { imageCount, messageCount, isPro } = get();

    // LIMIT TEKSHIRUVI
    if (!isPro) {
      if (base64Image && imageCount >= FREE_IMAGE_LIMIT) {
        set({ error: IMAGE_LIMIT_MESSAGE });
        return;
      }
      if (messageCount >= FREE_MESSAGE_LIMIT) {
        set({ error: LIMIT_MESSAGE });
        return;
      }
    }

    if (!text.trim() && !base64Image) return;

    const userMsg = { role: "user", text: text.trim() };
    const updated = [...get().messages, userMsg];
    set({ messages: updated, isLoading: true, error: null });

    try {
      const data = await get().callGroqAPI(updated);

      if (!data || data?.error) {
        const errMsg = data?.error?.message || "Noma'lum xatolik";
        set((state) => ({
          messages: [...state.messages, { role: "assistant", text: `⚠️ ${errMsg}` }],
          isLoading: false
        }));
        return;
      }

      const aiText = data?.choices?.[0]?.message?.content;

      if (aiText) {
        const nextMessageCount = messageCount + 1;
        set((state) => ({
          messages: [...state.messages, { role: "assistant", text: aiText }],
          imageCount: base64Image ? state.imageCount + 1 : state.imageCount,
          messageCount: nextMessageCount
        }));

        if (!isPro && nextMessageCount >= FREE_MESSAGE_LIMIT) {
          set({ error: LIMIT_MESSAGE });
        }
      } else {
        set((state) => ({
          messages: [...state.messages, { role: "assistant", text: "Javob bo'sh keldi." }]
        }));
      }
    } catch (err) {
      set((state) => ({
        messages: [...state.messages, { role: "assistant", text: "Tarmoq xatosi." }]
      }));
    } finally {
      set({ isLoading: false });
    }
  }
}));
