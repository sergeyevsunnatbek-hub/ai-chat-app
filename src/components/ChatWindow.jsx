import { useState, useRef, useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

// ===== Kod blokini "fayl kartochkasi" ko'rinishida render qilish =====
function CodeBlock({ language, value }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="rounded-xl overflow-hidden border border-zinc-800 my-2 max-w-full">
      <div className="flex justify-between items-center px-3 py-1.5 bg-zinc-800 text-xs">
        <span className="text-blue-400 font-bold uppercase tracking-wide">
          {language || "text"}
        </span>
        <button
          onClick={handleCopy}
          className="text-zinc-300 hover:text-white transition-colors px-2 py-0.5 rounded hover:bg-zinc-700"
        >
          {copied ? "✅ Nusxalandi" : "📋 Nusxalash"}
        </button>
      </div>
      <SyntaxHighlighter
        language={language || "text"}
        style={oneDark}
        customStyle={{ margin: 0, fontSize: "13px", borderRadius: 0 }}
        showLineNumbers={true}
        wrapLongLines={true}
      >
        {value}
      </SyntaxHighlighter>
    </div>
  );
}

// ===== AI javobini Markdown qilib chiqarish (kod, ro'yxat, link va h.k.) =====
function MessageContent({ text, darkMode }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        code({ inline, className, children }) {
          const match = /language-(\w+)/.exec(className || "");
          const codeString = String(children).replace(/\n$/, "");

          if (!inline) {
            return <CodeBlock language={match ? match[1] : ""} value={codeString} />;
          }
          return (
            <code
              className={`px-1.5 py-0.5 rounded text-sm font-mono ${
                darkMode ? "bg-zinc-800 text-orange-300" : "bg-zinc-200 text-orange-600"
              }`}
            >
              {children}
            </code>
          );
        },
        p({ children }) {
          return <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>;
        },
        ul({ children }) {
          return <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>;
        },
        ol({ children }) {
          return <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>;
        },
        strong({ children }) {
          return <strong className="font-bold">{children}</strong>;
        },
        a({ href, children }) {
          return (
            <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-400 underline">
              {children}
            </a>
          );
        },
      }}
    >
      {text}
    </ReactMarkdown>
  );
}

export default function ChatWindow() {
  const [input, setInput] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [reactions, setReactions] = useState({});
  const [selectedImage, setSelectedImage] = useState(null);
  const [isListening, setIsListening] = useState(false);

  const [checkoutStep, setCheckoutStep] = useState(1);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const {
    messages, isLoading, sendMessage, editMessage,
    darkMode, toggleTheme, isPro, togglePro,
    createNewChat, isPricingOpen, openPricing, closePricing, error
  } = useChatStore();

  const submit = async (e) => {
    e.preventDefault();
    if ((!input.trim() && !selectedImage) || isLoading || error) return;

    const textToSend = input;
    const imageToSend = selectedImage;

    setInput("");
    setSelectedImage(null);
    await sendMessage(textToSend, imageToSend);
  };

  const compressImage = (base64Str, maxWidth = 800, maxHeight = 800) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const compressedBase64 = canvas.toDataURL("image/jpeg", 0.7);
        resolve(compressedBase64);
      };
    });
  };

  const handleFileChange = (e) => {
    if (error) return;
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const compressed = await compressImage(reader.result);
        setSelectedImage(compressed);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVoiceInput = () => {
    if (error) return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "uz-UZ";
    recognition.interimResults = false;

    if (isListening) {
      recognition.stop();
      setIsListening(false);
      return;
    }

    setIsListening(true);
    recognition.start();

    recognition.onresult = (event) => {
      const speechToText = event.results[0][0].transcript;
      setInput((prev) => prev + " " + speechToText);
      setIsListening(false);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
  };

  const handleReaction = (index, type) => {
    setReactions((prev) => ({
      ...prev,
      [index]: prev[index] === type ? null : type
    }));
  };

  const handleEditSubmit = async (index) => {
    if (!editingText.trim() || isLoading || error) return;
    const textToEdit = editingText;
    setEditingIndex(null);
    await editMessage(index, textToEdit);
  };

  // DEMO TO'LOV - real karta tekshirish yo'q, faqat Pro qiladi
  const handleSubscribe = async (e) => {
    e.preventDefault();

    // Oddiy validatsiya - bo'sh bo'lmasin
    if (!cardNumber.trim() || !cardExpiry.trim() || !cardCvc.trim()) {
      alert("Iltimos, barcha maydonlarni to'ldiring!");
      return;
    }

    // Demo: real to'lov yo'q, foydalanuvchi darhol Pro bo'ladi
    togglePro();
    setCheckoutStep(1);
    closePricing();

    // Karta ma'lumotlarini tozalash (xavfsizlik uchun)
    setCardNumber("");
    setCardExpiry("");
    setCardCvc("");
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div className={`h-screen flex flex-col relative transition-colors duration-300 ${darkMode ? "bg-zinc-950 text-white" : "bg-zinc-50 text-zinc-900"}`}>

      {/* YUQORI PANEL */}
      <div className={`p-4 border-b flex justify-between items-center ${darkMode ? "border-zinc-800 bg-zinc-900" : "border-zinc-200 bg-white shadow-sm"}`}>
        <h1 className="font-bold text-xl flex items-center gap-2">
          Uzb AI {isPro && <span className="text-xs from-amber-500 to-orange-600 text-white px-2 py-0.5 rounded-full uppercase font-extrabold animate-pulse">PRO</span>}
        </h1>
        <div className="flex items-center gap-3">
          <button onClick={createNewChat} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${darkMode ? "bg-zinc-800 hover:bg-zinc-700 text-zinc-200" : "bg-zinc-200 hover:bg-zinc-300 text-zinc-800"}`}>🔄 Yangi Chat</button>
          <button onClick={openPricing} className="px-3 py-1.5 rounded-lg text-sm font-bold transition-all from-blue-600 to-indigo-600 text-white shadow-lg">⭐ Go Pro</button>
          <button onClick={toggleTheme} className={`p-2 rounded-lg transition-all ${darkMode ? "bg-zinc-800 hover:bg-zinc-700" : "bg-zinc-200 hover:bg-zinc-300"}`}>{darkMode ? "☀️" : "🌙"}</button>
        </div>
      </div>

      {/* XABARLAR RO'YXATI */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>

            {editingIndex === i ? (
              <div className="w-[75%] flex flex-col gap-2">
                <textarea
                  value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                  className={`w-full p-3 rounded-xl border outline-none ${darkMode ? "bg-zinc-900 text-white border-zinc-700" : "bg-white text-zinc-900 border-zinc-300"}`}
                  rows={2}
                />
                <div className="flex gap-2 justify-end">
                  <button onClick={() => setEditingIndex(null)} className="px-3 py-1 text-xs rounded-lg bg-zinc-600 text-white">Bekor qilish</button>
                  <button onClick={() => handleEditSubmit(i)} className="px-3 py-1 text-xs rounded-lg bg-blue-600 text-white">Saqlash</button>
                </div>
              </div>
            ) : (
              <div className="relative group max-w-[75%] flex flex-col">
                {msg.image && (
                  <img
                    src={msg.image}
                    alt="User attachment"
                    className="max-h-60 max-w-full rounded-2xl mb-1.5 object-cover border border-zinc-800 shadow-md"
                  />
                )}

                {msg.text && (
                  <div className={`px-4 py-3 rounded-2xl shadow-sm leading-relaxed ${
                    msg.role === "user" ? "bg-blue-600 text-white rounded-tr-none" : (darkMode ? "bg-zinc-900 text-zinc-100 border border-zinc-800 rounded-tl-none" : "bg-white text-zinc-800 border border-zinc-200 rounded-tl-none")
                  }`}>
                    <MessageContent text={msg.text} darkMode={darkMode} />
                  </div>
                )}

                {msg.role === "user" ? (
                  <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1.5 mt-1 self-end p-1 rounded-lg transition-opacity duration-200">
                    <button onClick={() => handleCopy(msg.text)} className="p-1 hover:bg-zinc-800 rounded text-xs">📋</button>
                    <button onClick={() => { setEditingIndex(i); setEditingText(msg.text); }} disabled={!!error} className="p-1 hover:bg-zinc-800 rounded text-xs disabled:opacity-30">✏️</button>
                  </div>
                ) : (
                  i !== 0 && (
                    <div className="flex items-center gap-2 mt-1.5 px-1">
                      <button onClick={() => handleCopy(msg.text)} className={`text-xs p-1 rounded transition-colors ${darkMode ? "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900" : "text-zinc-400 hover:text-zinc-600 hover:bg-zinc-200"}`}>📋 Nusxalash</button>
                      <button onClick={() => handleReaction(i, "like")} className={`text-xs p-1 rounded transition-colors ${reactions[i] === "like" ? "text-green-500 font-bold" : (darkMode ? "text-zinc-500 hover:text-zinc-300" : "text-zinc-400 hover:text-zinc-600")}`}>{reactions[i] === "like" ? "👍 Rahmat" : "👍"}</button>
                      <button onClick={() => handleReaction(i, "dislike")} className={`text-xs p-1 rounded transition-colors ${reactions[i] === "dislike" ? "text-red-500 font-bold" : (darkMode ? "text-zinc-500 hover:text-zinc-300" : "text-zinc-400 hover:text-zinc-600")}`}>{reactions[i] === "dislike" ? "👎 Yoqmadi" : "👎"}</button>
                    </div>
                  )
                )}
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className={`px-4 py-3 rounded-2xl animate-pulse ${darkMode ? "bg-zinc-900 text-zinc-400" : "bg-zinc-200 text-zinc-600"}`}>Uzb AI javob yozyapti... 🧠</div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* TANLANGAN RASM PREVIEW */}
      {selectedImage && (
        <div className={`px-4 py-2 flex items-center gap-3 border-t ${darkMode ? "bg-zinc-900 border-zinc-800" : "bg-zinc-100 border-zinc-200"}`}>
          <div className="relative">
            <img src={selectedImage} alt="Preview" className="h-14 w-14 object-cover rounded-lg border border-zinc-700" />
            <button onClick={() => setSelectedImage(null)} className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center font-bold">✕</button>
          </div>
          <span className="text-xs text-zinc-400">Rasm yuborishga tayyor (Siqilgan format)</span>
        </div>
      )}

      {/* INPUT PANEL VA QIZIL OGOHLANTIRISH */}
      <div className={`p-4 border-t flex flex-col gap-2 ${darkMode ? "bg-zinc-950" : "bg-white"}`}>
        {error && (
          <div className="bg-red-600 border border-red-500 text-white p-3 rounded-xl text-sm text-center font-bold shadow-lg animate-pulse">
            ⚠️ {error}
          </div>
        )}
        <form onSubmit={submit} className="flex items-center gap-2">
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" disabled={!!error} />

          <button
            type="button"
            onClick={() => fileInputRef.current.click()}
            disabled={isLoading || !!error}
            className={`p-2.5 rounded-xl text-lg transition-all disabled:opacity-40 ${darkMode ? "bg-zinc-900 hover:bg-zinc-800 text-zinc-400" : "bg-zinc-100 hover:bg-zinc-200 text-zinc-600"}`}
          >
            📎
          </button>

          <div className="flex-1 relative flex items-center">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={error ? "Limit yakunlandi..." : "Xabar yozing..."}
              disabled={isLoading || !!error}
              className={`w-full rounded-xl pl-4 pr-10 py-3 outline-none border disabled:opacity-50 ${darkMode ? "bg-zinc-900 text-white border-zinc-800 focus:border-zinc-700" : "bg-zinc-100 text-zinc-900 border-zinc-200 focus:border-zinc-400"}`}
            />
            <button
              type="button"
              onClick={handleVoiceInput}
              disabled={isLoading || !!error}
              className={`absolute right-3 p-1 rounded-full text-base transition-colors disabled:opacity-30 ${isListening ? "text-red-500 animate-ping" : (darkMode ? "text-zinc-500 hover:text-zinc-300" : "text-zinc-400 hover:text-zinc-600")}`}
            >
              🎙️
            </button>
          </div>

          <button disabled={isLoading || !!error} className="px-6 py-3 rounded-xl font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-800 disabled:text-zinc-500 transition-all">
            Yuborish
          </button>
        </form>
      </div>

      {/* CHATGPT TARZIDAGI 2 BOSQICHLI MODAL */}
      {isPricingOpen && (
        <div className="absolute inset-0 bg-zinc-950/95 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-5xl relative my-auto">

            <button
              onClick={() => { closePricing(); setCheckoutStep(1); }}
              className="absolute -top-10 right-2 text-white text-2xl font-bold hover:opacity-70 z-50"
            >
              ✕
            </button>

            {/* BOSQICH 1: TARIF REJALARI (ChatGPT Uslubida) */}
            {checkoutStep === 1 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-white">

                {/* Tarif 1: Go ($5) */}
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-2xl font-bold">Go</h3>
                    <div className="mt-4 mb-2 flex items-baseline">
                      <span className="text-4xl font-extrabold">$5</span>
                      <span className="text-zinc-400 text-sm ml-1">USD / week</span>
                    </div>
                    <p className="text-zinc-300 text-sm mb-6">Muloqotni kengaytirilgan imkoniyatlar bilan davom ettiring</p>
                    <button type="button" className="w-full py-3 rounded-xl bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition-all">Go tarifiga o'tish</button>
                    <ul className="mt-6 space-y-3 text-sm text-zinc-300 border-t border-zinc-800/60 pt-4">
                      <li>⚡ Baza model</li>
                      <li>💬 Ko'proq xabarlar va yuklamalar</li>
                      <li>🖼️ Ko'proq yaratiladigan tasvirlar</li>
                      <li>🧠 Yanada uzoqroq xotira</li>
                      <li>🎙️ Kengaytirilgan ovozli rejim</li>
                    </ul>
                  </div>
                </div>

                {/* Tarif 2: Plus ($20 - Tavsiya qilinadigan) */}
                <div className="bg-zinc-900/80 border-2 border-indigo-500/50 rounded-3xl p-6 flex flex-col justify-between relative shadow-xl shadow-indigo-500/5">
                  <span className="absolute -top-3 right-6 bg-indigo-600 text-[10px] uppercase font-black px-2.5 py-1 rounded-full tracking-wider">Cheklangan vaqt</span>
                  <div>
                    <h3 className="text-2xl font-bold text-indigo-400">Plus</h3>
                    <div className="mt-4 mb-2 flex items-baseline gap-2">
                      <span className="text-4xl font-extrabold">$20</span>
                      <span className="text-zinc-400 text-sm ml-1">USD / week</span>
                    </div>
                    <p className="text-zinc-300 text-sm mb-6">Ilg'or sun'iy intellektdan unumli foydalanish imkoniyati</p>
                    <button
                      type="button"
                      onClick={() => setCheckoutStep(2)}
                      className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20"
                    >
                      Plus tarifini olish
                    </button>
                    <ul className="mt-6 space-y-3 text-sm text-zinc-300 border-t border-zinc-800/60 pt-4">
                      <li>🚀 Kengaytirilgan modellar (Gemini 1.5 Pro)</li>
                      <li>📥 Ko'proq xabarlar va yuklamalar</li>
                      <li>💡 Thinking orqali ilg'or tasvirlar yaratish</li>
                      <li>🧠 Chatlar uchun kengaytirilgan xotira</li>
                      <li>💻 Kod yozish uchun maxsus yordamchi</li>
                      <li>🔬 Kengaytirilgan chuqur tadqiqot</li>
                      <li>📂 Loyihalar va foydalanuvchi GPT-lari</li>
                    </ul>
                  </div>
                </div>

                {/* Tarif 3: Pro ($112) */}
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-2xl font-bold">Pro</h3>
                    <div className="mt-4 mb-2 flex items-baseline">
                      <span className="text-4xl font-extrabold">$112</span>
                      <span className="text-zinc-400 text-sm ml-1">USD / week</span>
                    </div>
                    <p className="text-zinc-300 text-sm mb-6">Mahsuldorligingizni maksimal darajada oshiring</p>
                    <button type="button" className="w-full py-3 rounded-xl bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition-all">Pro tarifiga o'tish</button>
                    <ul className="mt-6 space-y-3 text-sm text-zinc-300 border-t border-zinc-800/60 pt-4">
                      <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Plus imkoniyatlari va yana:</p>
                      <li>📈 Foydalanish hajmi Plus-ga qaraganda 5 yoki 20 baravar ko'p</li>
                      <li>✨ Frontier Pro modeli</li>
                      <li>⚙️ Codex tizimiga maksimal ruxsat</li>
                      <li>🔍 Maksimal darajadagi chuqur tadqiqot</li>
                      <li>💬 Cheksiz asosiy chat muloqoti</li>
                      <li>🎨 Cheksiz va tezkor tasvirlar generatsiyasi</li>
                      <li>🔬 Eksperimental funksiyalarga erta ruxsat</li>
                    </ul>
                  </div>
                </div>

              </div>
            ) : (
              /* BOSQICH 2: KARTA BILAN TO'LOV QILISH SAHIFASI (ChatGPT Uslubida) */
              <div className="bg-zinc-950 text-white p-8 rounded-3xl border border-zinc-800 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

                {/* Chap tomon: Karta kiritish oynasi */}
                <div className="md:col-span-7 space-y-6">
                  <button
                    onClick={() => setCheckoutStep(1)}
                    className="text-zinc-400 hover:text-white flex items-center gap-2 text-sm font-medium transition-colors"
                  >
                    ⬅️ Tarifni o'zgartirish
                  </button>
                  <h2 className="text-2xl font-bold">Rejangizni sozlang</h2>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 font-bold mb-2">To'lov usuli</label>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="border-2 border-white bg-zinc-900 p-4 rounded-xl flex items-center gap-3 cursor-pointer">
                        <span className="text-xl">💳</span>
                        <span className="font-medium text-sm">Karta</span>
                      </div>
                      <div className="border border-zinc-800 bg-zinc-900/40 p-4 rounded-xl flex items-center gap-3 opacity-50 cursor-not-allowed">
                        <span className="text-xl">🅿️</span>
                        <span className="font-medium text-sm">PayPal</span>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleSubscribe} className="space-y-4">
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1.5 font-medium">Karta raqami</label>
                      <div className="relative flex items-center">
                        <input
                          type="text"
                          required
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="0000 0000 0000 0000"
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm outline-none focus:border-zinc-700 tracking-widest font-mono"
                        />
                        <span className="absolute right-4 text-xs text-zinc-500 font-bold">VISA / MC</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1.5 font-medium">Amal qilish muddati</label>
                        <input
                          type="text"
                          required
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm outline-none focus:border-zinc-700 text-center font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1.5 font-medium">Xavfsizlik kodi (CVC)</label>
                        <input
                          type="password"
                          required
                          maxLength={3}
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value)}
                          placeholder="123"
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm outline-none focus:border-zinc-700 text-center font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 pt-2">
                      <input type="checkbox" id="saveDetails" className="mt-1 rounded border-zinc-800 bg-zinc-900 text-blue-600 focus:ring-0" />
                      <label htmlFor="saveDetails" className="text-xs text-zinc-400 leading-normal cursor-pointer select-none">
                        Kelgusidagi xaridlar uchun to'lov ma'lumotlarini xavfsiz saqlash shartlariga roziman.
                      </label>
                    </div>
                  </form>
                </div>

                {/* O'ng tomon: Buyurtma tafsilotlari (Plus rejasi) */}
                <div className="md:col-span-5 bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-indigo-400">Plus rejasi</h3>
                    <p className="text-xs text-zinc-400 mt-1">Asosiy funksiyalar va imkoniyatlar:</p>
                    <ul className="mt-4 space-y-2 text-xs text-zinc-300">
                      <li>⚡ GPT-5 versiyasi bilan tezkor va aqlli javoblar</li>
                      <li>📥 Yana ham ko'proq xabarlar limiti va fayllar yuklash</li>
                      <li>🖼️ Yuqori sifatli tasvirlarni tezkor yaratish</li>
                      <li>🧠 Kengaytirilgan kontekst va chat xotirasi</li>
                    </ul>
                  </div>

                  <div className="border-t border-zinc-800/80 pt-4 space-y-2 text-sm">
                    <div className="flex justify-between text-zinc-400">
                      <span>Oylik obuna</span>
                      <span>20,00 $</span>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>Hisoblangan soliq</span>
                      <span>0,00 $</span>
                    </div>
                    <div className="flex justify-between font-bold text-base border-t border-zinc-800/50 pt-3 text-white">
                      <span>Bugun to'lanadigan jami</span>
                      <span>20,00 $</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSubscribe}
                    className="w-full py-3.5 rounded-xl bg-white text-black font-bold text-sm hover:bg-zinc-200 transition-all shadow-lg active:scale-[0.98]"
                  >
                    Obuna bo'lish
                  </button>
                </div>

              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
