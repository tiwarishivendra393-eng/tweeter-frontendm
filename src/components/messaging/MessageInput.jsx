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
      className="px-3 sm:px-4 py-3 border-t border-linkedin-border flex items-center gap-1 sm:gap-2 bg-cream-highlight rounded-b-xl"
    >
      <button
        type="button"
        aria-label="Attach"
        className="hidden sm:flex text-linkedin-muted hover:text-linkedin-blue min-w-[40px] min-h-[40px] items-center justify-center transition-colors"
      >
        <Paperclip className="w-5 h-5" />
      </button>
      <button
        type="button"
        aria-label="Emoji"
        className="hidden sm:flex text-linkedin-muted hover:text-linkedin-blue min-w-[40px] min-h-[40px] items-center justify-center transition-colors"
      >
        <Smile className="w-5 h-5" />
      </button>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a message..."
        disabled={disabled}
        className="flex-1 input-field rounded-full py-2.5 min-h-[44px]"
      />
      <button
        type="submit"
        disabled={!text.trim() || disabled}
        aria-label="Send"
        className="min-w-[44px] min-h-[44px] flex items-center justify-center text-linkedin-blue hover:bg-cream-deep/40 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Send className="w-5 h-5" />
      </button>
    </form>
  );
}
