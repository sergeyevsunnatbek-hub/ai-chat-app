import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Mail, Shield } from 'lucide-react'
import { useStore } from '../store/useStore'

export default function ProfileDrawer() {
  const { isProfileOpen, toggleProfile, currentChat, theme } = useStore()

  return (
    <AnimatePresence>
      {isProfileOpen && (
        <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.2 }} className={`fixed right-0 top-0 w-80 h-full z-50 flex flex-col shadow-2xl border-l ${theme === 'dark' ? 'bg-[#17212b] border-[#101921]' : 'bg-white border-gray-200'}`}>
          <div className={`h-16 px-4 border-b flex items-center gap-4 ${theme === 'dark' ? 'border-[#101921]' : 'border-gray-200'}`}>
            <button onClick={() => toggleProfile(false)} className="text-gray-400 hover:text-blue-400 transition-colors"><X size={20} /></button>
            <h3 className={`font-medium text-md ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Group Info</h3>
          </div>
          <div className={`p-6 flex flex-col items-center border-b ${theme === 'dark' ? 'border-[#101921] bg-[#1a2633]' : 'border-gray-200 bg-gray-50'}`}>
            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mb-3 shadow-lg ${theme === 'dark' ? 'bg-[#2b394a]' : 'bg-gray-200'}`}>{currentChat?.avatar}</div>
            <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{currentChat?.name}</h2>
            <p className="text-xs text-gray-400 mt-0.5">@senior_dev_channel</p>
          </div>
          <div className="p-4 space-y-4 flex-1 overflow-y-auto">
            <div className="flex gap-4 items-start">
              <Mail size={18} className="text-gray-400 mt-1" />
              <div className="text-sm">
                <p className={`font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Description</p>
                <p className="text-gray-400 text-xs mt-0.5">Architectural review & clean code metrics pipeline discussion.</p>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <Shield size={18} className="text-gray-400 mt-1" />
              <div className="text-sm">
                <p className={`font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Security</p>
                <p className="text-gray-400 text-xs mt-0.5">End-to-End Encrypted Node State TLS 1.3</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}