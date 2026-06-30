import { useState, useEffect, useCallback } from "react";
import { Trash2 } from "lucide-react";
import * as adminApi from "../../api/admin.api";
import AdminTable from "../../components/admin/AdminTable";
import ConfirmDelete from "../../components/admin/ConfirmDelete";
import Pagination from "../../components/admin/Pagination";

export default function AdminConnectionsPage() {
  const [connections, setConnections] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchConnections = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getConnections({
        page,
        limit: 20,
        status: statusFilter || undefined,
      });
      setConnections(res.data.connections);
      setPages(res.data.pagination.pages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  const handleStatusChange = async (id, status) => {
    try {
      await adminApi.updateConnection(id, { status });
      fetchConnections();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await adminApi.deleteConnection(deleteId);
      setDeleteId(null);
      fetchConnections();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: "requester",
      label: "Requester",
      render: (row) => row.requester?.name || "—",
    },
    {
      key: "recipient",
      label: "Recipient",
      render: (row) => row.recipient?.name || "—",
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <select
          value={row.status}
          onChange={(e) => handleStatusChange(row.id, e.target.value)}
          className="px-2 py-1 text-xs rounded border border-linkedin-border bg-cream-card"
        >
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
        </select>
      ),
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
        <h2 className="text-xl font-semibold">Connections</h2>
        <p className="text-sm text-linkedin-muted">Manage connection requests</p>
      </div>

      <div className="mb-4">
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 text-sm rounded-lg border border-linkedin-border bg-cream-card"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
        </select>
      </div>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      <AdminTable columns={columns} rows={connections} loading={loading} emptyMessage="No connections found" />
      <Pagination page={page} pages={pages} onPageChange={setPage} />

      <ConfirmDelete
        open={!!deleteId}
        title="Delete connection"
        message="This connection will be permanently removed."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}
