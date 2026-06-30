import { useState, useEffect, useCallback } from "react";
import { Trash2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import * as adminApi from "../../api/admin.api";
import AdminTable from "../../components/admin/AdminTable";
import ConfirmDelete from "../../components/admin/ConfirmDelete";
import Pagination from "../../components/admin/Pagination";

const statuses = ["applied", "reviewing", "rejected", "accepted"];

export default function AdminApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getApplications({
        page,
        limit: 20,
        status: statusFilter || undefined,
      });
      setApplications(res.data.applications);
      setPages(res.data.pagination.pages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleStatusChange = async (id, status) => {
    try {
      await adminApi.updateApplication(id, { status });
      fetchApplications();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await adminApi.deleteApplication(deleteId);
      setDeleteId(null);
      fetchApplications();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const canManageApplication = (row) =>
    row.job?.postedBy && row.job.postedBy === user?.id;

  const columns = [
    {
      key: "user",
      label: "Applicant",
      render: (row) => row.user?.name || "—",
    },
    {
      key: "job",
      label: "Job",
      render: (row) =>
        row.job ? `${row.job.title} at ${row.job.company}` : "—",
    },
    {
      key: "status",
      label: "Status",
      render: (row) =>
        canManageApplication(row) ? (
          <select
            value={row.status}
            onChange={(e) => handleStatusChange(row.id, e.target.value)}
            className="px-2 py-1 text-xs rounded border border-linkedin-border bg-cream-card"
          >
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        ) : (
          <span className="text-xs text-linkedin-muted capitalize">{row.status}</span>
        ),
    },
    {
      key: "createdAt",
      label: "Applied",
      render: (row) => new Date(row.createdAt).toLocaleDateString(),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <button type="button" onClick={() => setDeleteId(row.id)} className="p-1 hover:text-red-400">
          <Trash2 className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold">Job Applications</h2>
        <p className="text-sm text-linkedin-muted">
          Review applications. You can only accept or reject applications for jobs you posted.
        </p>
      </div>

      <div className="mb-4">
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 text-sm rounded-lg border border-linkedin-border bg-cream-card"
        >
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      <AdminTable columns={columns} rows={applications} loading={loading} emptyMessage="No applications found" />
      <Pagination page={page} pages={pages} onPageChange={setPage} />

      <ConfirmDelete
        open={!!deleteId}
        title="Delete application"
        message="This application will be permanently removed."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}
