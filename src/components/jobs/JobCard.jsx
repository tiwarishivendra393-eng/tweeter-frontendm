import { MapPin, Clock, Bookmark } from "lucide-react";
import { formatDate } from "../../utils/formatDate";

export default function JobCard({ job, onApply, isApplied, isOwnJob, isSaved, onToggleSave }) {
  return (
    <div className="bg-cream-card rounded-xl border border-linkedin-border p-5 hover:border-linkedin-blue/30 transition-all shadow-lg shadow-black/20">
      <div className="flex gap-4">
        <img
          src={job.companyLogo}
          alt={job.company}
          className="w-14 h-14 rounded-lg object-cover shrink-0 ring-1 ring-cream-deep"
        />
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-base hover:text-linkedin-blue hover:underline cursor-pointer">
            {job.title}
          </h3>
          <p className="text-sm text-linkedin-text mt-0.5">{job.company}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-linkedin-muted">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-linkedin-blue" />
              {job.location}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-linkedin-blue" />
              {formatDate(job.postedDate)}
            </span>
          </div>
          <p className="text-xs text-linkedin-muted mt-1">
            {job.type} · {job.salary}
          </p>
          <p className="text-sm text-linkedin-text mt-3 line-clamp-2">
            {job.description}
          </p>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        {isOwnJob ? (
          <span className="px-5 py-1.5 text-sm font-semibold rounded-full bg-cream-highlight text-linkedin-muted">
            Your job posting
          </span>
        ) : (
          <button
            type="button"
            onClick={onApply}
            disabled={isApplied}
            className={`px-5 py-1.5 text-sm font-semibold rounded-full transition-colors ${
              isApplied
                ? "bg-cream-highlight text-linkedin-muted cursor-default"
                : "bg-linkedin-blue text-white hover:bg-linkedin-blue-dark shadow-md shadow-linkedin-blue/20"
            }`}
          >
            {isApplied ? "Applied" : "Easy Apply"}
          </button>
        )}
        <button
          type="button"
          onClick={onToggleSave}
          className={`flex items-center gap-1.5 px-5 py-1.5 text-sm font-semibold rounded-full border transition-colors ${
            isSaved
              ? "border-linkedin-blue bg-cream-highlight text-linkedin-blue"
              : "border-linkedin-blue text-linkedin-blue hover:bg-cream-highlight"
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
          {isSaved ? "Saved" : "Save"}
        </button>
      </div>
    </div>
  );
}
