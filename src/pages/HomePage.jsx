import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import LeftSidebar from "../components/layout/LeftSidebar";
import RightSidebar from "../components/layout/RightSidebar";
import CreatePost from "../components/feed/CreatePost";
import PostCard from "../components/feed/PostCard";
import { useAuth } from "../context/AuthContext";
import * as postsApi from "../api/posts.api";
import * as savedApi from "../api/saved.api";

export default function HomePage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const topic = searchParams.get("topic")?.trim() || "";
  const [posts, setPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFeed = async () => {
      setLoading(true);
      setError("");
      try {
        const [feedRes, savedRes] = await Promise.all([
          postsApi.getFeed(1, 10, topic),
          savedApi.getSavedItems(),
        ]);
        setPosts(feedRes.data.posts);
        setSavedPosts(new Set(savedRes.data.posts.map((p) => p.id)));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchFeed();
  }, [topic]);

  const clearTopic = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("topic");
      return next;
    });
  };

  const handleToggleSavePost = async (postId) => {
    try {
      const res = await savedApi.toggleSavedPost(postId);
      setSavedPosts((prev) => {
        const next = new Set(prev);
        if (res.data.saved) next.add(postId);
        else next.delete(postId);
        return next;
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleNewPost = async (payload) => {
    const res = await postsApi.createPost(payload);
    const newPost = res.data.post;
    if (!topic || newPost.content?.toLowerCase().includes(topic.toLowerCase())) {
      setPosts((prev) => [newPost, ...prev]);
    }
  };

  const handlePostUpdate = (updatedPost) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === updatedPost.id ? updatedPost : p))
    );
  };

  const handleRepost = (repost) => {
    setPosts((prev) => [repost, ...prev]);
  };

  if (loading) {
    return (
      <div className="max-w-[1128px] mx-auto px-4 py-12 text-center">
        <p className="text-linkedin-muted text-sm">Loading feed...</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1128px] mx-auto px-3 sm:px-4 py-4 sm:py-6">
      {error && (
        <p className="text-sm text-red-400 mb-4">{error}</p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] lg:grid-cols-[240px_1fr_300px] gap-4">
        <LeftSidebar />

        <div className="space-y-3 min-w-0">
          {topic && (
            <div className="flex items-center justify-between gap-3 bg-cream-card border border-linkedin-border rounded-xl px-4 py-3">
              <div>
                <p className="text-xs text-linkedin-muted">Showing posts about</p>
                <p className="text-sm font-semibold text-linkedin-text">{topic}</p>
              </div>
              <button
                type="button"
                onClick={clearTopic}
                className="p-1.5 rounded-full hover:bg-cream-highlight text-linkedin-muted hover:text-linkedin-text transition-colors"
                aria-label="Clear topic filter"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <CreatePost user={user} onPost={handleNewPost} />
          {posts.length === 0 ? (
            <p className="text-sm text-linkedin-muted text-center py-8">
              {topic
                ? `No posts found for "${topic}". Try another topic or clear the filter.`
                : "No posts yet. Be the first to post!"}
            </p>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                author={post.author}
                currentUserId={user?.id}
                onUpdate={handlePostUpdate}
                onRepost={handleRepost}
                isSaved={savedPosts.has(post.id)}
                onToggleSave={() => handleToggleSavePost(post.id)}
              />
            ))
          )}
        </div>

        <RightSidebar activeTopic={topic} />
      </div>
    </div>
  );
}
