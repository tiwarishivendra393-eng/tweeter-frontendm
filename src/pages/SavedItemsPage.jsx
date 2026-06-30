import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/feed/PostCard";
import JobCard from "../components/jobs/JobCard";
import * as savedApi from "../api/saved.api";

export default function SavedItemsPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("posts");

  useEffect(() => {
    const fetchSaved = async () => {
      try {
        const res = await savedApi.getSavedItems();
        setPosts(res.data.posts);
        setJobs(res.data.jobs);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSaved();
  }, []);

  const handlePostUpdate = (updatedPost) => {
    setPosts((prev) => prev.map((p) => (p.id === updatedPost.id ? updatedPost : p)));
  };

  const handleUnsavePost = async (postId) => {
    try {
      await savedApi.toggleSavedPost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUnsaveJob = async (jobId) => {
    try {
      await savedApi.toggleSavedJob(jobId);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
    } catch (err) {
      setError(err.message);
    }
  };

  const tabClass = (tab) =>
    `px-4 py-1.5 text-sm font-semibold rounded-full border transition-colors ${
      activeTab === tab
        ? "bg-linkedin-blue text-white border-linkedin-blue shadow-md shadow-linkedin-blue/20"
        : "border-linkedin-muted text-linkedin-muted hover:border-linkedin-blue hover:text-linkedin-blue"
    }`;

  if (loading) {
    return (
      <div className="max-w-[744px] mx-auto px-4 py-12 text-center">
        <p className="text-linkedin-muted text-sm">Loading saved items...</p>
      </div>
    );
  }

  return (
    <div className="max-w-[744px] mx-auto px-4 py-6">
      <div className="bg-cream-card rounded-xl border border-linkedin-border p-6 mb-4 shadow-lg shadow-black/20">
        <h1 className="text-xl font-semibold">Saved items</h1>
        <p className="text-sm text-linkedin-muted mt-1">
          Posts and jobs you saved for later.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => setActiveTab("posts")} className={tabClass("posts")}>
            Posts
            {posts.length > 0 && <span className="ml-1.5 text-xs">({posts.length})</span>}
          </button>
          <button type="button" onClick={() => setActiveTab("jobs")} className={tabClass("jobs")}>
            Jobs
            {jobs.length > 0 && <span className="ml-1.5 text-xs">({jobs.length})</span>}
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      {activeTab === "posts" ? (
        <div className="space-y-3">
          {posts.length === 0 ? (
            <p className="text-sm text-linkedin-muted text-center py-8">
              No saved posts yet.
            </p>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                author={post.author}
                currentUserId={user?.id}
                onUpdate={handlePostUpdate}
                isSaved
                onToggleSave={() => handleUnsavePost(post.id)}
              />
            ))
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.length === 0 ? (
            <p className="text-sm text-linkedin-muted text-center py-8">
              No saved jobs yet.
            </p>
          ) : (
            jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                isApplied={false}
                isOwnJob={job.postedBy === user?.id}
                isSaved
                onToggleSave={() => handleUnsaveJob(job.id)}
                onApply={() => {}}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
