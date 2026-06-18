import ChatWindow from "../components/ChatWindow";
import { useChatStore } from "../store/useChatStore";

export default function App() {
  const darkMode = useChatStore((s) => s.darkMode);

  return (
    <div className={`h-screen w-screen transition-colors duration-300 ${darkMode ? "bg-zinc-950" : "bg-zinc-50"}`}>
      <ChatWindow />
    </div>
  );
}