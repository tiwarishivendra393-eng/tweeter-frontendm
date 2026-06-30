import { useState, useEffect } from "react";
import * as messagesApi from "../../api/messages.api";

export default function SendPostModal({ open, onClose, onSend, post }) {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError("");
    messagesApi
      .getConversations()
      .then((res) => setConversations(res.data.conversations))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [open]);

  if (!open || !post) return null;

  const handleSend = async (conversationId) => {
    setSending(true);
    setError("");
    try {
      await onSend(conversationId);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40">
      <div className="bg-cream-card rounded-xl border border-linkedin-border w-full max-w-md shadow-xl max-h-[80vh] flex flex-col">
        <div className="px-5 py-4 border-b border-linkedin-border">
          <h2 className="font-semibold text-linkedin-text">Send post</h2>
          <p className="text-xs text-linkedin-muted mt-1 line-clamp-2">{post.content}</p>
        </div>
        <div className="overflow-y-auto flex-1 p-2">
          {loading ? (
            <p className="text-sm text-linkedin-muted text-center py-6">Loading...</p>
          ) : conversations.length === 0 ? (
            <p className="text-sm text-linkedin-muted text-center py-6">
              No conversations yet. Start messaging someone first.
            </p>
          ) : (
            conversations.map((convo) => (
              <button
                key={convo.id}
                type="button"
                disabled={sending}
                onClick={() => handleSend(convo.id)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-cream-highlight rounded-lg text-left disabled:opacity-50"
              >
                <img
                  src={convo.participant?.avatar}
                  alt=""
                  className="w-10 h-10 rounded-full object-cover"
                />
                <span className="text-sm font-medium">{convo.participant?.name}</span>
              </button>
            ))
          )}
        </div>
        {error && (
          <p className="text-xs text-red-400 px-5 py-2">{error}</p>
        )}
        <div className="px-5 py-3 border-t border-linkedin-border">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 text-sm font-semibold rounded-full border border-linkedin-border hover:bg-cream-highlight"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
