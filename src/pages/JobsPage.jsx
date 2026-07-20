import { useState, useEffect, useCallback } from "react";
import { Plus, ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import JobCard from "../components/jobs/JobCard";
import PostJobModal from "../components/jobs/PostJobModal";
import ReceivedApplications from "../components/jobs/ReceivedApplications";
import * as jobsApi from "../api/jobs.api";
import * as savedApi from "../api/saved.api";

const JOB_FILTERS = ["Full-time", "Part-time"];

export default function JobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [myPostedJobs, setMyPostedJobs] = useState([]);
  const [applied, setApplied] = useState(new Set());
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [receivedApplications, setReceivedApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applicationsLoading, setApplicationsLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("Full-time");
  const [showPostModal, setShowPostModal] = useState(false);
  const [activeTab, setActiveTab] = useState("browse");

  const hasPostedJobs = myPostedJobs.length > 0;

  const loadJobs = useCallback(async () => {
    const [jobsRes, appliedRes, savedRes] = await Promise.all([
      jobsApi.getJobs(),
      jobsApi.getAppliedJobs(),
      savedApi.getSavedItems(),
    ]);
    setJobs(jobsRes.data.jobs);
    setApplied(new Set(appliedRes.data.applications.map((a) => a.job.id)));
    setSavedJobs(new Set(savedRes.data.jobs.map((j) => j.id)));
  }, []);

  const loadMyPostedJobs = useCallback(async () => {
    const res = await jobsApi.getMyJobs();
    setMyPostedJobs(res.data.jobs);
  }, []);

  const loadReceivedApplications = useCallback(async () => {
    setApplicationsLoading(true);
    try {
      const res = await jobsApi.getReceivedApplications();
      setReceivedApplications(res.data.applications);
    } catch (err) {
      setError(err.message);
    } finally {
      setApplicationsLoading(false);
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        await Promise.all([
          loadJobs(),
          loadMyPostedJobs(),
          loadReceivedApplications(),
        ]);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [loadJobs, loadMyPostedJobs, loadReceivedApplications]);

  useEffect(() => {
    if (!hasPostedJobs && activeTab === "applications") {
      setActiveTab("browse");
    }
  }, [hasPostedJobs, activeTab]);

  const handleApply = async (jobId) => {
    try {
      await jobsApi.applyToJob(jobId);
      setApplied((prev) => new Set(prev).add(jobId));
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePostJob = async (form) => {
    await jobsApi.createJob(form);
    await Promise.all([loadJobs(), loadMyPostedJobs(), loadReceivedApplications()]);
  };

  const handleToggleSaveJob = async (jobId) => {
    try {
      const res = await savedApi.toggleSavedJob(jobId);
      setSavedJobs((prev) => {
        const next = new Set(prev);
        if (res.data.saved) next.add(jobId);
        else next.delete(jobId);
        return next;
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleApplicationStatusChange = async (applicationId, status) => {
    try {
      await jobsApi.updateReceivedApplication(applicationId, { status });
      await loadReceivedApplications();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredJobs = jobs.filter((job) => job.type === activeFilter);

  if (loading) {
    return (
      <div className="max-w-[1128px] mx-auto px-4 py-12 text-center">
        <p className="text-linkedin-muted text-sm">Loading jobs...</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1128px] mx-auto px-3 sm:px-4 py-4 sm:py-6">
      <div className="bg-cream-card rounded-xl border border-linkedin-border p-4 sm:p-6 mb-4 shadow-lg shadow-black/20">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold">Jobs</h1>
            <p className="text-sm text-linkedin-muted mt-1">
              Find your next opportunity or post a job when you need to hire.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPostModal(true)}
            className="btn-primary flex items-center justify-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Post a job
          </button>
        </div>

        {hasPostedJobs && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("applications")}
              className={`px-4 py-1.5 text-sm font-semibold rounded-full border transition-colors ${
                activeTab === "applications"
                  ? "bg-linkedin-blue text-white border-linkedin-blue shadow-md shadow-linkedin-blue/20"
                  : "border-linkedin-muted text-linkedin-muted hover:border-linkedin-blue hover:text-linkedin-blue"
              }`}
            >
              Applications to my jobs
              {receivedApplications.length > 0 && (
                <span className="ml-1.5 text-xs">({receivedApplications.length})</span>
              )}
            </button>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {JOB_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-1.5 text-sm font-semibold rounded-full border transition-colors ${
                filter === activeFilter
                  ? "bg-linkedin-blue text-white border-linkedin-blue shadow-md shadow-linkedin-blue/20"
                  : "border-linkedin-muted text-linkedin-muted hover:border-linkedin-blue hover:text-linkedin-blue"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      {activeTab === "browse" ? (
        <div className="space-y-3">
          {filteredJobs.length === 0 ? (
            <p className="text-sm text-linkedin-muted text-center py-8">
              No {activeFilter.toLowerCase()} jobs right now.
            </p>
          ) : (
            filteredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                isApplied={applied.has(job.id)}
                isOwnJob={job.postedBy === user?.id}
                isSaved={savedJobs.has(job.id)}
                onToggleSave={() => handleToggleSaveJob(job.id)}
                onApply={() => handleApply(job.id)}
              />
            ))
          )}
        </div>
      ) : (
        <div className="bg-cream-card rounded-xl border border-linkedin-border p-6 shadow-lg shadow-black/20">
          <button
            type="button"
            onClick={() => setActiveTab("browse")}
            className="flex items-center gap-1.5 text-sm text-linkedin-blue hover:underline mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to jobs
          </button>
          <h2 className="text-base font-semibold mb-1">Applications to my jobs</h2>
          <p className="text-sm text-linkedin-muted mb-4">
            Review applicants and accept or reject them for jobs you posted.
          </p>
          <ReceivedApplications
            applications={receivedApplications}
            loading={applicationsLoading}
            onStatusChange={handleApplicationStatusChange}
          />
        </div>
      )}

      <PostJobModal
        open={showPostModal}
        onClose={() => setShowPostModal(false)}
        onPosted={handlePostJob}
      />
    </div>
  );
}
