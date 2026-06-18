import { create } from 'zustand'

export const useStore = create((set) => ({
  currentChat: { id: 1, name: 'Senior Developer Group', avatar: '💻', type: 'group' },
  activeTab: 'chats',
  isProfileOpen: false,
  isUserOpen: false,
  isSettingsOpen: false,
  searchQuery: '',
  theme: 'dark',
  messages: {
    1: [
      { id: 1, text: 'Framer Motion animations dynamically injected into the active node array wrapper.', time: '21:45', sender: 'other', avatar: '💻' },
      { id: 2, text: 'Perfect. Clean execution without redundant overhead state cycles.', time: '21:49', sender: 'me' }
    ],
    2: [],
    3: []
  },
  setCurrentChat: (chat) => set({ currentChat: chat, isUserOpen: false, isProfileOpen: false }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  toggleProfile: (open) => set({ isProfileOpen: open, isUserOpen: false }),
  toggleUser: (open) => set({ isUserOpen: open, isProfileOpen: false }),
  toggleSettings: (open) => set({ isSettingsOpen: open }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
  addMessage: (chatId, text) => set((state) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const newMsg = { id: Date.now(), text, time, sender: 'me' }
    return {
      messages: {
        ...state.messages,
        [chatId]: [...(state.messages[chatId] || []), newMsg]
      }
    }
  })
}))