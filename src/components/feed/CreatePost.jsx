import { useState, useRef } from "react";
import { Image, Calendar, Newspaper, X } from "lucide-react";
import * as postsApi from "../../api/posts.api";
import EventModal from "./EventModal";
import ArticleModal from "./ArticleModal";
import { getAvatarUrl } from "../../utils/avatar";

export default function CreatePost({ user, onPost }) {
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showEventModal, setShowEventModal] = useState(false);
  const [showArticleModal, setShowArticleModal] = useState(false);
  const fileInputRef = useRef(null);

  const resetForm = () => {
    setContent("");
    setImageUrl(null);
    setImagePreview(null);
    setError("");
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const res = await postsApi.uploadImage(file);
      setImageUrl(res.data.url);
      setImagePreview(URL.createObjectURL(file));
    } catch (err) {
      setError(err.message || "Failed to upload image");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (payload = null) => {
    const data = payload || {
      content: content.trim(),
      postType: imageUrl ? "media" : "text",
      image: imageUrl,
    };

    if (!data.content?.trim() && !data.image) return;

    setSubmitting(true);
    setError("");
    try {
      await onPost(data);
      resetForm();
    } catch (err) {
      setError(err.message || "Failed to create post");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEventSubmit = (eventData) => {
    handleSubmit(eventData);
  };

  const handleArticleSubmit = (articleData) => {
    handleSubmit(articleData);
  };

  const canPost = content.trim() || imageUrl;

  return (
    <>
      <div className="bg-cream-card rounded-xl border border-linkedin-border p-4 shadow-lg shadow-black/20">
        <div className="flex gap-3">
          <img
            src={getAvatarUrl(user.name, user.avatar)}
            alt=""
            className="w-12 h-12 rounded-full object-cover shrink-0 ring-2 ring-cream-deep bg-cream-highlight"
          />
          <button
            type="button"
            onClick={() => document.getElementById("post-input")?.focus()}
            className="flex-1 text-left px-4 py-3 rounded-full border border-linkedin-border text-sm text-linkedin-muted hover:bg-cream-highlight transition-colors bg-cream-highlight/30"
          >
            Start a post
          </button>
        </div>

        <textarea
          id="post-input"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What do you want to talk about?"
          className="w-full mt-3 px-4 py-2 text-sm border border-linkedin-border rounded-lg resize-none outline-none focus:ring-2 focus:ring-linkedin-blue/25 bg-cream-highlight/20 min-h-[80px]"
        />

        {imagePreview && (
          <div className="relative mt-3 rounded-lg overflow-hidden border border-linkedin-border">
            <img src={imagePreview} alt="Preview" className="w-full max-h-64 object-cover" />
            <button
              type="button"
              onClick={() => {
                setImageUrl(null);
                setImagePreview(null);
              }}
              className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full text-white hover:bg-black/70"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {error && (
          <p className="text-xs text-red-400 mt-2">{error}</p>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageSelect}
        />

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-linkedin-border">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading || submitting}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-linkedin-muted hover:bg-cream-highlight hover:text-linkedin-blue transition-colors disabled:opacity-50"
            >
              <Image className="w-4 h-4 text-linkedin-blue" />
              <span className="hidden sm:inline">{uploading ? "Uploading..." : "Media"}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowEventModal(true)}
              disabled={submitting}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-linkedin-muted hover:bg-cream-highlight hover:text-linkedin-blue transition-colors disabled:opacity-50"
            >
              <Calendar className="w-4 h-4 text-linkedin-blue" />
              <span className="hidden sm:inline">Event</span>
            </button>
            <button
              type="button"
              onClick={() => setShowArticleModal(true)}
              disabled={submitting}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-linkedin-muted hover:bg-cream-highlight hover:text-linkedin-blue transition-colors disabled:opacity-50"
            >
              <Newspaper className="w-4 h-4 text-linkedin-blue" />
              <span className="hidden sm:inline">Article</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={!canPost || submitting || uploading}
            className="px-5 py-1.5 bg-linkedin-blue text-white text-sm font-semibold rounded-lg hover:bg-linkedin-blue-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-linkedin-blue/20"
          >
            {submitting ? "Posting..." : "Post"}
          </button>
        </div>
      </div>

      <EventModal
        open={showEventModal}
        onClose={() => setShowEventModal(false)}
        onSubmit={handleEventSubmit}
      />
      <ArticleModal
        open={showArticleModal}
        onClose={() => setShowArticleModal(false)}
        onSubmit={handleArticleSubmit}
      />
    </>
  );
}
