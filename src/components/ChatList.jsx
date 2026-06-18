import React from 'react';

export default function ChatList() {
  const mockChats = [
    { id: 1, name: "Senior Developer Group", lastMessage: "Zustand store optimized...", unread: 4 },
    { id: 2, name: "Asrorbek (Freelancer)", lastMessage: "Upwork profile updated!", unread: 0 },
    { id: 3, name: "Code Sandbox (Gemini AI)", lastMessage: "AI Engine yoniq...", unread: 0 },
  ];

  return (
    <div className="w-80 h-full bg-zinc-900/40 border-r border-zinc-800/60 flex flex-col hidden md:flex">
      {/* Qidiruv qismi */}
      <div className="p-4">
        <input 
          type="text" 
          placeholder="Search..." 
          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-sm text-zinc-300 focus:outline-none focus:border-zinc-700 transition-all"
        />
      </div>

      {/* Ro'yxat */}
      <div className="flex-1 overflow-y-auto space-y-1 px-2">
        {mockChats.map((chat) => (
          <div 
            key={chat.id} 
            className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
              chat.id === 3 ? 'bg-zinc-800/60 text-white' : 'hover:bg-zinc-900/40 text-zinc-400'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-700/50 flex items-center justify-center text-lg shadow-inner">
              {chat.id === 3 ? "🤖" : "💻"}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-center mb-0.5">
                <h4 className="text-sm font-medium text-zinc-200 truncate">{chat.name}</h4>
              </div>
              <p className="text-xs text-zinc-500 truncate">{chat.lastMessage}</p>
            </div>
            
            {chat.unread > 0 && (
              <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-pulse">
                {chat.unread}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}