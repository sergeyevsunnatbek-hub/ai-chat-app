import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Globe, Lock, Palette } from 'lucide-react'
import { useStore } from '../store/useStore'

export default function SettingsModal() {
  const { isSettingsOpen, toggleSettings, theme } = useStore()

  return (
    <AnimatePresence>
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center">
          <div className="absolute inset-0" onClick={() => toggleSettings(false)} />
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className={`w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden relative z-10 ${theme === 'dark' ? 'bg-[#17212b] border-[#202b36]' : 'bg-white border-gray-200'}`}>
            <div className={`h-14 px-6 border-b flex items-center justify-between ${theme === 'dark' ? 'border-[#101921]' : 'border-gray-200'}`}>
              <h3 className={`font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Settings</h3>
              <button onClick={() => toggleSettings(false)} className="text-gray-400 hover:text-blue-400 transition-colors"><X size={18} /></button>
            </div>
            <div className="p-4 space-y-1">
              <div className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-colors ${theme === 'dark' ? 'hover:bg-[#202b36] text-gray-200' : 'hover:bg-gray-100 text-gray-800'}`}><Palette size={18} className="text-gray-400" /><span className="text-sm font-medium">Chat Settings</span></div>
              <div className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-colors ${theme === 'dark' ? 'hover:bg-[#202b36] text-gray-200' : 'hover:bg-gray-100 text-gray-800'}`}><Lock size={18} className="text-gray-400" /><span className="text-sm font-medium">Privacy and Security</span></div>
              <div className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-colors ${theme === 'dark' ? 'hover:bg-[#202b36] text-gray-200' : 'hover:bg-gray-100 text-gray-800'}`}><Globe size={18} className="text-gray-400" /><span className="text-sm font-medium">Language</span></div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}