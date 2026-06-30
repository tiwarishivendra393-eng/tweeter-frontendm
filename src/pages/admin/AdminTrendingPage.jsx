import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import * as adminApi from "../../api/admin.api";
import AdminTable from "../../components/admin/AdminTable";
import AdminModal from "../../components/admin/AdminModal";
import ConfirmDelete from "../../components/admin/ConfirmDelete";
import Pagination from "../../components/admin/Pagination";

const emptyForm = { topic: "", posts: 0 };

export default function AdminTrendingPage() {
  const [trending, setTrending] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTrending = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getTrending({ page, limit: 15 });
      setTrending(res.data.trending);
      setPages(res.data.pagination.pages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchTrending();
  }, [fetchTrending]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ topic: item.topic, posts: item.posts || 0 });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await adminApi.updateTrending(editing.id, form);
      } else {
        await adminApi.createTrending(form);
      }
      setModalOpen(false);
      fetchTrending();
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
      await adminApi.deleteTrending(deleteId);
      setDeleteId(null);
      fetchTrending();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "topic", label: "Topic" },
    { key: "posts", label: "Posts" },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex gap-2">
          <button type="button" onClick={() => openEdit(row)} className="p-1 hover:text-linkedin-blue">
            <Pencil className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => setDeleteId(row.id)} className="p-1 hover:text-red-400">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold">Trending</h2>
          <p className="text-sm text-linkedin-muted">Manage trending topics</p>
        </div>
        <button type="button" onClick={openCreate} className="flex items-center gap-1.5 px-4 py-2 bg-linkedin-blue text-white rounded-lg text-sm font-medium">
          <Plus className="w-4 h-4" />
          Add topic
        </button>
      </div>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      <AdminTable columns={columns} rows={trending} loading={loading} />
      <Pagination page={page} pages={pages} onPageChange={setPage} />

      <AdminModal open={modalOpen} title={editing ? "Edit trending" : "Create trending"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-3">
          <input required placeholder="Topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border" />
          <input type="number" placeholder="Post count" value={form.posts} onChange={(e) => setForm({ ...form, posts: Number(e.target.value) })} className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border" />
          <button type="submit" disabled={saving} className="w-full py-2 bg-linkedin-blue text-white rounded-lg text-sm font-medium disabled:opacity-50">
            {saving ? "Saving..." : editing ? "Update" : "Create"}
          </button>
        </form>
      </AdminModal>

      <ConfirmDelete open={!!deleteId} title="Delete trending" message="This trending topic will be permanently removed." onConfirm={handleDelete} onCancel={() => setDeleteId(null)} loading={deleting} />
    </div>
  );
}
