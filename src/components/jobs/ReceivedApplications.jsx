import { formatDateTime } from "../../utils/formatDate";

const statuses = ["applied", "reviewing", "rejected", "accepted"];

export default function ReceivedApplications({
  applications,
  loading,
  onStatusChange,
}) {
  if (loading) {
    return (
      <p className="text-sm text-linkedin-muted text-center py-6">
        Loading applications...
      </p>
    );
  }

  if (applications.length === 0) {
    return (
      <p className="text-sm text-linkedin-muted text-center py-6">
        No applications to your jobs yet.
      </p>
    );
  }

  return (
    <div className="divide-y divide-linkedin-border/60">
      {applications.map((application) => (
        <div
          key={application.id}
          className="flex flex-col sm:flex-row sm:items-center gap-3 py-4 first:pt-0 last:pb-0"
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {application.user?.avatar ? (
              <img
                src={application.user.avatar}
                alt=""
                className="w-10 h-10 rounded-full object-cover shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-cream-highlight shrink-0" />
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium text-linkedin-text truncate">
                {application.user?.name || "Unknown applicant"}
              </p>
              <p className="text-xs text-linkedin-muted truncate">
                Applied for {application.job?.title} at {application.job?.company}
              </p>
              <p className="text-xs text-linkedin-muted mt-0.5">
                {formatDateTime(application.createdAt)}
              </p>
            </div>
          </div>
          <select
            value={application.status}
            onChange={(e) => onStatusChange(application.id, e.target.value)}
            className="px-3 py-1.5 text-sm rounded-lg border border-linkedin-border bg-cream-card shrink-0"
          >
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
