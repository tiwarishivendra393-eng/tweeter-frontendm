import { useState, useEffect, useCallback } from "react";
import { Trash2 } from "lucide-react";
import * as adminApi from "../../api/admin.api";
import AdminTable from "../../components/admin/AdminTable";
import ConfirmDelete from "../../components/admin/ConfirmDelete";
import Pagination from "../../components/admin/Pagination";

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getMessages({ page, limit: 20, search: search || undefined });
      setMessages(res.data.messages);
      setPages(res.data.pagination.pages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await adminApi.deleteMessage(deleteId);
      setDeleteId(null);
      fetchMessages();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: "sender",
      label: "Sender",
      render: (row) => row.sender?.name || "—",
    },
    {
      key: "text",
      label: "Message",
      render: (row) => <span className="line-clamp-2 max-w-md">{row.text}</span>,
    },
    {
      key: "read",
      label: "Read",
      render: (row) => (row.read ? "Yes" : "No"),
    },
    {
      key: "createdAt",
      label: "Date",
      render: (row) => new Date(row.createdAt).toLocaleString(),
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
        <h2 className="text-xl font-semibold">Messages</h2>
        <p className="text-sm text-linkedin-muted">View and moderate messages</p>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search messages..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full max-w-sm px-3 py-2 text-sm rounded-lg border border-linkedin-border bg-cream-card"
        />
      </div>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      <AdminTable columns={columns} rows={messages} loading={loading} />
      <Pagination page={page} pages={pages} onPageChange={setPage} />

      <ConfirmDelete
        open={!!deleteId}
        title="Delete message"
        message="This message will be permanently removed."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}
