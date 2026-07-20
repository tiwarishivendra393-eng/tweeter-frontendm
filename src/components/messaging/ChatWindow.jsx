import { formatRelativeTime } from "../../utils/formatDate";
import { ArrowLeft } from "lucide-react";
import { getAvatarUrl } from "../../utils/avatar";

export default function ChatWindow({
  conversation,
  participant,
  currentUserId,
  onBack,
}) {
  if (!conversation || !participant) {
    return (
      <div className="bg-cream-card rounded-xl border border-linkedin-border h-full flex items-center justify-center flex-1 shadow-lg shadow-black/20">
        <p className="text-linkedin-muted text-sm px-4 text-center">
          Select a conversation to start messaging
        </p>
      </div>
    );
  }

  return (
    <div className="bg-cream-card rounded-xl border border-linkedin-border flex flex-col flex-1 min-h-0 shadow-lg shadow-black/20">
      <div className="px-3 sm:px-4 py-3 border-b border-linkedin-border flex items-center gap-2 sm:gap-3 bg-cream-highlight">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to conversations"
            className="md:hidden shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-linkedin-muted hover:text-linkedin-text hover:bg-cream-deep/50"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <img
          src={getAvatarUrl(participant.name, participant.avatar)}
          alt=""
          className="w-10 h-10 rounded-full object-cover ring-2 ring-cream-deep"
        />
        <div className="min-w-0">
          <h3 className="font-semibold text-sm text-linkedin-text truncate">
            {participant.username ? `@${participant.username}` : participant.name}
          </h3>
          <p className="text-xs text-linkedin-muted line-clamp-1">
            {participant.headline}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 bg-linkedin-bg/50">
        {conversation.messages?.map((msg) => {
          const isOwn = msg.senderId === currentUserId;
          return (
            <div
              key={msg.id}
              className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                  isOwn
                    ? "bg-linkedin-blue text-white rounded-br-sm shadow-md shadow-linkedin-blue/20"
                    : "bg-cream-highlight text-linkedin-text rounded-bl-sm border border-linkedin-border"
                }`}
              >
                <p className="break-words">{msg.text}</p>
                <p
                  className={`text-[10px] mt-1 ${
                    isOwn ? "text-indigo-200" : "text-linkedin-muted"
                  }`}
                >
                  {formatRelativeTime(msg.timestamp)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
