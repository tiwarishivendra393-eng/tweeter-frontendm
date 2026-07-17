import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import * as adminApi from "../../api/admin.api";
import AdminTable from "../../components/admin/AdminTable";
import AdminModal from "../../components/admin/AdminModal";
import ConfirmDelete from "../../components/admin/ConfirmDelete";
import Pagination from "../../components/admin/Pagination";

const emptyForm = { title: "", source: "", time: "", readers: 0, url: "" };

export default function AdminNewsPage() {
  const [news, setNews] = useState([]);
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

  const fetchNews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getNews({ page, limit: 15 });
      setNews(res.data.news);
      setPages(res.data.pagination.pages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      title: item.title,
      source: item.source || "",
      time: item.time || "",
      readers: item.readers || 0,
      url: item.url || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await adminApi.updateNews(editing.id, form);
      } else {
        await adminApi.createNews(form);
      }
      setModalOpen(false);
      fetchNews();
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
      await adminApi.deleteNews(deleteId);
      setDeleteId(null);
      fetchNews();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "title", label: "Title" },
    { key: "source", label: "Source" },
    { key: "time", label: "Time" },
    { key: "readers", label: "Readers" },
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
          <h2 className="text-xl font-semibold">News</h2>
          <p className="text-sm text-linkedin-muted">Manage news feed items</p>
        </div>
        <button type="button" onClick={openCreate} className="flex items-center gap-1.5 px-4 py-2 bg-linkedin-blue text-white rounded-lg text-sm font-medium">
          <Plus className="w-4 h-4" />
          Add news
        </button>
      </div>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      <AdminTable columns={columns} rows={news} loading={loading} />
      <Pagination page={page} pages={pages} onPageChange={setPage} />

      <AdminModal open={modalOpen} title={editing ? "Edit news" : "Create news"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-3">
          <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border" />
          <input placeholder="Source" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border" />
          <input placeholder="Time (e.g. 2h ago)" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border" />
          <input placeholder="Article URL" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border" />
          <input type="number" placeholder="Readers" value={form.readers} onChange={(e) => setForm({ ...form, readers: Number(e.target.value) })} className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border" />
          <button type="submit" disabled={saving} className="w-full py-2 bg-linkedin-blue text-white rounded-lg text-sm font-medium disabled:opacity-50">
            {saving ? "Saving..." : editing ? "Update" : "Create"}
          </button>
        </form>
      </AdminModal>

      <ConfirmDelete open={!!deleteId} title="Delete news" message="This news item will be permanently removed." onConfirm={handleDelete} onCancel={() => setDeleteId(null)} loading={deleting} />
    </div>
  );
}
