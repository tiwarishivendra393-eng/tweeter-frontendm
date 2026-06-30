import { useState } from "react";

export default function ArticleModal({ open, onClose, onSubmit }) {
  const [articleTitle, setArticleTitle] = useState("");
  const [articleUrl, setArticleUrl] = useState("");
  const [content, setContent] = useState("");

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!articleTitle.trim() || !articleUrl.trim()) return;
    onSubmit({
      content: content.trim() || `Sharing: ${articleTitle.trim()}`,
      postType: "article",
      articleTitle: articleTitle.trim(),
      articleUrl: articleUrl.trim(),
    });
    setArticleTitle("");
    setArticleUrl("");
    setContent("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40">
      <div className="bg-cream-card rounded-xl border border-linkedin-border w-full max-w-md shadow-xl">
        <div className="px-5 py-4 border-b border-linkedin-border">
          <h2 className="font-semibold text-linkedin-text">Share an article</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Article title</label>
            <input
              type="text"
              value={articleTitle}
              onChange={(e) => setArticleTitle(e.target.value)}
              placeholder="Title of the article"
              required
              className="w-full px-3 py-2 text-sm border border-linkedin-border rounded-lg bg-cream-highlight/30 outline-none focus:ring-2 focus:ring-linkedin-blue/25"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Article URL</label>
            <input
              type="url"
              value={articleUrl}
              onChange={(e) => setArticleUrl(e.target.value)}
              placeholder="https://example.com/article"
              required
              className="w-full px-3 py-2 text-sm border border-linkedin-border rounded-lg bg-cream-highlight/30 outline-none focus:ring-2 focus:ring-linkedin-blue/25"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Your comment (optional)</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Add your thoughts..."
              className="w-full px-3 py-2 text-sm border border-linkedin-border rounded-lg bg-cream-highlight/30 outline-none focus:ring-2 focus:ring-linkedin-blue/25 min-h-[60px] resize-none"
            />
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold rounded-full border border-linkedin-border hover:bg-cream-highlight"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold rounded-full bg-linkedin-blue text-white hover:bg-linkedin-blue-dark"
            >
              Post article
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
