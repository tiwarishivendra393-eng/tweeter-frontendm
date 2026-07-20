import { formatRelativeTime } from "../../utils/formatDate";
import { getAvatarUrl } from "../../utils/avatar";

export default function ChatList({ conversations, activeId, onSelect }) {
  return (
    <div className="bg-cream-card rounded-xl border border-linkedin-border overflow-hidden h-full flex flex-col shadow-lg shadow-black/20">
      <div className="p-4 border-b border-linkedin-border bg-cream-highlight/40">
        <h2 className="font-semibold text-base text-linkedin-text">Messaging</h2>
      </div>
      <ul className="overflow-y-auto flex-1">
        {conversations.length === 0 ? (
          <li className="px-4 py-8 text-center text-sm text-linkedin-muted">
            No conversations yet
          </li>
        ) : (
          conversations.map((convo) => {
            const participant = convo.participant;
            if (!participant) return null;
            const isActive = convo.id === activeId;

            return (
              <li key={convo.id}>
                <button
                  type="button"
                  onClick={() => onSelect(convo.id)}
                  className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors min-h-[64px] ${
                    isActive ? "bg-cream-highlight" : "hover:bg-cream-highlight/50"
                  }`}
                >
                  <img
                    src={getAvatarUrl(participant.name, participant.avatar)}
                    alt=""
                    className="w-12 h-12 rounded-full object-cover shrink-0 ring-2 ring-cream-deep"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline">
                      <span className="font-semibold text-sm truncate text-linkedin-text">
                        {participant.username
                          ? `@${participant.username}`
                          : participant.name}
                      </span>
                      <span className="text-[11px] text-linkedin-muted shrink-0 ml-2">
                        {formatRelativeTime(convo.lastMessageTime)}
                      </span>
                    </div>
                    <p className="text-xs text-linkedin-muted truncate mt-0.5">
                      {convo.lastMessage}
                    </p>
                  </div>
                  {convo.unread > 0 && (
                    <span className="w-5 h-5 bg-linkedin-blue text-white text-[10px] rounded-full flex items-center justify-center shrink-0 font-semibold">
                      {convo.unread}
                    </span>
                  )}
                </button>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
