import { CheckCheck } from "lucide-react";
export default function MessageBubble({ from, text, time }) {
  const isMe = from === "me";
  return (
    <div className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
      <div className="max-w-[75%]">
        <div
          className={`rounded-2xl px-3 py-2 shadow-sm transition ${
            isMe
              ? "bg-indigo-600 text-white rounded-br-md"
              : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-md"
          }`}
        >
          <p className="text-pretty">{text}</p>
        </div>
        <div
          className={`mt-1 flex items-center gap-1 text-[11px] ${
            isMe ? "text-indigo-100" : "text-gray-500 dark:text-gray-400"
          }`}
        >
          <span>{time}</span>
          {isMe && <CheckCheck size={14} className="opacity-80" />}
        </div>
      </div>
    </div>
  );
}
