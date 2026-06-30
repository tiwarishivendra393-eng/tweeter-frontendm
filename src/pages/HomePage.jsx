import { useState, useEffect } from "react";
import LeftSidebar from "../components/layout/LeftSidebar";
import RightSidebar from "../components/layout/RightSidebar";
import CreatePost from "../components/feed/CreatePost";
import PostCard from "../components/feed/PostCard";
import { useAuth } from "../context/AuthContext";
import * as postsApi from "../api/posts.api";
import * as savedApi from "../api/saved.api";

export default function HomePage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFeed = async () => {
      try {
        const [feedRes, savedRes] = await Promise.all([
          postsApi.getFeed(),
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
  }, []);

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
    setPosts((prev) => [res.data.post, ...prev]);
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
    <div className="max-w-[1128px] mx-auto px-4 py-6">
      {error && (
        <p className="text-sm text-red-400 mb-4">{error}</p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] lg:grid-cols-[240px_1fr_300px] gap-4">
        <LeftSidebar />

        <div className="space-y-3 min-w-0">
          <CreatePost user={user} onPost={handleNewPost} />
          {posts.length === 0 ? (
            <p className="text-sm text-linkedin-muted text-center py-8">
              No posts yet. Be the first to post!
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

        <RightSidebar />
      </div>
    </div>
  );
}
