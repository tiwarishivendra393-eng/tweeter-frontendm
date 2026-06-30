import { useState } from "react";
import { Send, Paperclip, Smile } from "lucide-react";

export default function MessageInput({ onSend, disabled }) {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim() || disabled) return;
    onSend(text.trim());
    setText("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="px-4 py-3 border-t border-linkedin-border flex items-center gap-2 bg-cream-highlight rounded-b-xl"
    >
      <button
        type="button"
        className="text-linkedin-muted hover:text-linkedin-blue p-1 transition-colors"
      >
        <Paperclip className="w-5 h-5" />
      </button>
      <button
        type="button"
        className="text-linkedin-muted hover:text-linkedin-blue p-1 transition-colors"
      >
        <Smile className="w-5 h-5" />
      </button>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a message..."
        disabled={disabled}
        className="flex-1 input-field rounded-full py-2"
      />
      <button
        type="submit"
        disabled={!text.trim() || disabled}
        className="p-2 text-linkedin-blue hover:bg-cream-highlight rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Send className="w-5 h-5" />
      </button>
    </form>
  );
}
