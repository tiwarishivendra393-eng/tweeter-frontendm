import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2 } from "lucide-react";
import * as adminApi from "../../api/admin.api";
import AdminTable from "../../components/admin/AdminTable";
import AdminModal from "../../components/admin/AdminModal";
import ConfirmDelete from "../../components/admin/ConfirmDelete";
import Pagination from "../../components/admin/Pagination";

const emptyForm = {
  recipient: "",
  type: "general",
  message: "",
};

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getNotifications({ page, limit: 20 });
      setNotifications(res.data.notifications);
      setPages(res.data.pagination.pages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await adminApi.createNotification(form);
      setModalOpen(false);
      setForm(emptyForm);
      fetchNotifications();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await adminApi.deleteNotification(deleteId);
      setDeleteId(null);
      fetchNotifications();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: "recipient",
      label: "Recipient",
      render: (row) => row.recipient?.name || "—",
    },
    { key: "type", label: "Type" },
    {
      key: "message",
      label: "Message",
      render: (row) => <span className="line-clamp-2 max-w-sm">{row.message}</span>,
    },
    {
      key: "read",
      label: "Read",
      render: (row) => (row.read ? "Yes" : "No"),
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold">Notifications</h2>
          <p className="text-sm text-linkedin-muted">Manage user notifications</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-linkedin-blue text-white rounded-lg text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Send notification
        </button>
      </div>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      <AdminTable columns={columns} rows={notifications} loading={loading} />
      <Pagination page={page} pages={pages} onPageChange={setPage} />

      <AdminModal open={modalOpen} title="Send notification" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-3">
          <input
            required
            placeholder="Recipient user ID"
            value={form.recipient}
            onChange={(e) => setForm({ ...form, recipient: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border"
          />
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border"
          >
            <option value="general">General</option>
            <option value="connection">Connection</option>
            <option value="like">Like</option>
            <option value="comment">Comment</option>
            <option value="message">Message</option>
            <option value="job">Job</option>
          </select>
          <textarea
            required
            placeholder="Message"
            rows={3}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border"
          />
          <button type="submit" disabled={saving} className="w-full py-2 bg-linkedin-blue text-white rounded-lg text-sm font-medium disabled:opacity-50">
            {saving ? "Sending..." : "Send"}
          </button>
        </form>
      </AdminModal>

      <ConfirmDelete
        open={!!deleteId}
        title="Delete notification"
        message="This notification will be permanently removed."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}
