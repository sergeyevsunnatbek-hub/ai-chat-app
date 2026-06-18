import React from 'react'
import { motion } from 'framer-motion'
import { Menu, MessageSquare, User, Settings, Moon, Sun } from 'lucide-react'
import { useStore } from '../store/useStore'

export default function SidebarMenu() {
  const { activeTab, setActiveTab, toggleSettings, toggleTheme, theme } = useStore()

  return (
    <div className={`w-16 h-full border-r flex flex-col items-center py-4 justify-between ${theme === 'dark' ? 'bg-[#17212b] border-[#101921]' : 'bg-white border-gray-200'}`}>
      <div className="flex flex-col gap-6 items-center w-full">
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className={`p-2 rounded-xl transition-colors ${theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-[#202b36]' : 'text-gray-500 hover:text-black hover:bg-gray-100'}`}>
          <Menu size={22} />
        </motion.button>
        <motion.button onClick={() => setActiveTab('chats')} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className={`p-2 rounded-xl ${activeTab === 'chats' ? 'text-blue-400 bg-[#243447]' : theme === 'dark' ? 'text-gray-400 hover:bg-[#202b36]' : 'text-gray-500 hover:bg-gray-100'}`}>
          <MessageSquare size={22} />
        </motion.button>
        <motion.button onClick={() => setActiveTab('contacts')} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className={`p-2 rounded-xl ${activeTab === 'contacts' ? 'text-blue-400 bg-[#243447]' : theme === 'dark' ? 'text-gray-400 hover:bg-[#202b36]' : 'text-gray-500 hover:bg-gray-100'}`}>
          <User size={22} />
        </motion.button>
      </div>
      <div className="flex flex-col gap-6 items-center w-full">
        <button onClick={toggleTheme} className={`p-2 rounded-xl transition-colors ${theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-[#202b36]' : 'text-gray-500 hover:text-black hover:bg-gray-100'}`}>
          {theme === 'dark' ? <Moon size={22} /> : <Sun size={22} />}
        </button>
        <button onClick={() => toggleSettings(true)} className={`p-2 rounded-xl transition-colors ${theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-[#202b36]' : 'text-gray-500 hover:text-black hover:bg-gray-100'}`}>
          <Settings size={22} />
        </button>
      </div>
    </div>
  )
}