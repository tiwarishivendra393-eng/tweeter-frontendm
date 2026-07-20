import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ThumbsUp,
  MessageCircle,
  Repeat2,
  Send,
  Calendar,
  MapPin,
  Newspaper,
  ExternalLink,
  Bookmark,
} from "lucide-react";
import { formatRelativeTime } from "../../utils/formatDate";
import * as postsApi from "../../api/posts.api";
import SendPostModal from "./SendPostModal";
import { getAvatarUrl } from "../../utils/avatar";

export default function PostCard({ post, author, currentUserId, onUpdate, onRepost, isSaved, onToggleSave }) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [loadingAction, setLoadingAction] = useState(null);
  const [actionError, setActionError] = useState("");
  const [showSendModal, setShowSendModal] = useState(false);
  const [repostSuccess, setRepostSuccess] = useState(false);

  if (!author) return null;

  const handleLike = async () => {
    setLoadingAction("like");
    setActionError("");
    try {
      const res = await postsApi.likePost(post.id);
      onUpdate(res.data.post);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setLoadingAction("comment");
    setActionError("");
    try {
      const res = await postsApi.commentOnPost(post.id, commentText.trim());
      onUpdate(res.data.post);
      setCommentText("");
      setShowComments(true);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleRepost = async () => {
    setLoadingAction("repost");
    setActionError("");
    try {
      const res = await postsApi.repostPost(post.id);
      onUpdate(res.data.post);
      if (res.data.repost && onRepost) {
        onRepost(res.data.repost);
      }
      setRepostSuccess(true);
      setTimeout(() => setRepostSuccess(false), 2000);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleSend = async (conversationId) => {
    await postsApi.sendPost(post.id, conversationId);
  };

  const actionClass = (active) =>
    `flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50 ${
      active
        ? "text-linkedin-blue bg-cream-highlight"
        : "text-linkedin-muted hover:bg-cream-highlight hover:text-linkedin-blue"
    }`;

  return (
    <>
      <article className="bg-cream-card rounded-xl border border-linkedin-border overflow-hidden shadow-lg shadow-black/20 hover:border-linkedin-border/80 transition-all">
        <div className="p-4 pb-0">
          <div className="flex gap-3">
            <Link to={`/profile/${author.id}`}>
              <img
                src={getAvatarUrl(author?.name, author?.avatar)}
                alt=""
                className="w-12 h-12 rounded-full object-cover hover:opacity-90 ring-2 ring-cream-deep bg-cream-highlight"
              />
            </Link>
            <div className="flex-1 min-w-0">
              <Link
                to={`/profile/${author.id}`}
                className="font-semibold text-sm hover:text-linkedin-blue hover:underline"
              >
                {author.username ? `@${author.username}` : author.name}
              </Link>
              {author.username && author.name && (
                <p className="text-xs text-linkedin-muted line-clamp-1">{author.name}</p>
              )}
              <p className="text-xs text-linkedin-muted line-clamp-1">
                {author.headline}
              </p>
              <p className="text-xs text-linkedin-muted">
                {formatRelativeTime(post.timestamp)} · 🌐
              </p>
            </div>
            {onToggleSave && (
              <button
                type="button"
                onClick={onToggleSave}
                aria-label={isSaved ? "Unsave post" : "Save post"}
                className={`shrink-0 p-1.5 rounded-full transition-colors ${
                  isSaved
                    ? "text-linkedin-blue"
                    : "text-linkedin-muted hover:text-linkedin-blue hover:bg-cream-highlight"
                }`}
              >
                <Bookmark className={`w-5 h-5 ${isSaved ? "fill-current" : ""}`} />
              </button>
            )}
          </div>
        </div>

        <div className="px-4 py-3">
          <p className="text-sm text-linkedin-text whitespace-pre-wrap leading-relaxed">
            {post.content}
          </p>
        </div>

        {post.postType === "event" && (post.eventDate || post.eventLocation) && (
          <div className="mx-4 mb-3 p-3 bg-cream-highlight/50 rounded-lg border border-linkedin-border/60 space-y-1">
            {post.eventDate && (
              <p className="flex items-center gap-2 text-xs text-linkedin-text">
                <Calendar className="w-4 h-4 text-linkedin-blue shrink-0" />
                {new Date(post.eventDate).toLocaleString()}
              </p>
            )}
            {post.eventLocation && (
              <p className="flex items-center gap-2 text-xs text-linkedin-text">
                <MapPin className="w-4 h-4 text-linkedin-blue shrink-0" />
                {post.eventLocation}
              </p>
            )}
          </div>
        )}

        {post.postType === "article" && post.articleTitle && (
          <a
            href={post.articleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-4 mb-3 flex items-start gap-3 p-3 bg-cream-highlight/50 rounded-lg border border-linkedin-border/60 hover:bg-cream-highlight transition-colors"
          >
            <Newspaper className="w-5 h-5 text-linkedin-blue shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-linkedin-text">{post.articleTitle}</p>
              {post.articleUrl && (
                <p className="text-xs text-linkedin-blue flex items-center gap-1 mt-1 truncate">
                  <ExternalLink className="w-3 h-3 shrink-0" />
                  {post.articleUrl}
                </p>
              )}
            </div>
          </a>
        )}

        {post.image && (
          <img
            src={post.image}
            alt="Post attachment"
            className="w-full object-cover max-h-[400px]"
          />
        )}

        <div className="px-4 py-2 flex justify-between text-xs text-linkedin-muted">
          <span>{post.likes} reactions</span>
          <span>
            {post.comments} comments · {post.shares} reposts
          </span>
        </div>

        {repostSuccess && (
          <p className="px-4 py-1 text-xs text-green-700 bg-green-50">Reposted to your feed!</p>
        )}
        {actionError && (
          <p className="px-4 py-1 text-xs text-red-400">{actionError}</p>
        )}

        <div className="px-2 py-1 border-t border-linkedin-border flex">
          <button
            type="button"
            onClick={handleLike}
            disabled={loadingAction === "like"}
            className={actionClass(post.likedByMe)}
          >
            <ThumbsUp className={`w-4 h-4 ${post.likedByMe ? "fill-current" : ""}`} />
            <span className="hidden sm:inline">Like</span>
          </button>
          <button
            type="button"
            onClick={() => setShowComments((v) => !v)}
            className={actionClass(showComments)}
          >
            <MessageCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Comment</span>
          </button>
          <button
            type="button"
            onClick={handleRepost}
            disabled={loadingAction === "repost"}
            className={actionClass(false)}
          >
            <Repeat2 className="w-4 h-4" />
            <span className="hidden sm:inline">Repost</span>
          </button>
          <button
            type="button"
            onClick={() => setShowSendModal(true)}
            className={actionClass(false)}
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>

        {showComments && (
          <div className="px-4 pb-4 border-t border-linkedin-border/60 bg-cream-highlight/20">
            {post.commentsList?.length > 0 && (
              <ul className="space-y-3 py-3">
                {post.commentsList.map((comment) => (
                  <li key={comment.id} className="flex gap-2">
                    <img
                      src={getAvatarUrl(comment.user?.name, comment.user?.avatar)}
                      alt=""
                      className="w-8 h-8 rounded-full object-cover shrink-0 bg-cream-highlight"
                    />
                    <div className="bg-cream-card rounded-lg px-3 py-2 flex-1 border border-linkedin-border/40">
                      <p className="text-xs font-semibold">{comment.user?.name}</p>
                      <p className="text-sm text-linkedin-text mt-0.5">{comment.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <form onSubmit={handleComment} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                disabled={loadingAction === "comment"}
                className="flex-1 px-3 py-2 text-sm border border-linkedin-border rounded-full bg-cream-card outline-none focus:ring-2 focus:ring-linkedin-blue/25"
              />
              <button
                type="submit"
                disabled={!commentText.trim() || loadingAction === "comment"}
                className="px-4 py-2 text-sm font-semibold rounded-full bg-linkedin-blue text-white hover:bg-linkedin-blue-dark disabled:opacity-50"
              >
                Post
              </button>
            </form>
          </div>
        )}
      </article>

      <SendPostModal
        open={showSendModal}
        onClose={() => setShowSendModal(false)}
        onSend={handleSend}
        post={post}
      />
    </>
  );
}
