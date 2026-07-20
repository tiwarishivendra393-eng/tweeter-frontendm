import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import * as adminApi from "../../api/admin.api";
import AdminTable from "../../components/admin/AdminTable";
import AdminModal from "../../components/admin/AdminModal";
import ConfirmDelete from "../../components/admin/ConfirmDelete";
import Pagination from "../../components/admin/Pagination";

const emptyForm = {
  author: "",
  content: "",
  postType: "text",
  image: "",
};

export default function AdminPostsPage() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getPosts({ page, limit: 15, search: search || undefined });
      setPosts(res.data.posts);
      setPages(res.data.pagination.pages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (post) => {
    setEditing(post);
    setForm({
      author: post.authorId || post.author?.id || "",
      content: post.content,
      postType: post.postType || "text",
      image: post.image || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await adminApi.updatePost(editing.id, form);
      } else {
        await adminApi.createPost(form);
      }
      setModalOpen(false);
      fetchPosts();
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
      await adminApi.deletePost(deleteId);
      setDeleteId(null);
      fetchPosts();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: "author",
      label: "Author",
      render: (row) => row.author?.name || "—",
    },
    {
      key: "content",
      label: "Content",
      render: (row) => (
        <span className="line-clamp-2 max-w-xs">{row.content}</span>
      ),
    },
    {
      key: "image",
      label: "Image",
      render: (row) =>
        row.image ? (
          <a href={row.image} target="_blank" rel="noopener noreferrer" className="inline-block">
            <img
              src={row.image}
              alt=""
              className="w-12 h-12 rounded-lg object-cover border border-linkedin-border bg-cream-highlight"
            />
          </a>
        ) : (
          <span className="text-linkedin-muted text-xs">—</span>
        ),
    },
    { key: "postType", label: "Type" },
    { key: "likes", label: "Likes" },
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
          <h2 className="text-xl font-semibold">Posts</h2>
          <p className="text-sm text-linkedin-muted">Manage feed posts</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-1.5 px-4 py-2 bg-linkedin-blue text-white rounded-lg text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add post
        </button>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search content..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full max-w-sm px-3 py-2 text-sm rounded-lg border border-linkedin-border bg-cream-card"
        />
      </div>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      <AdminTable columns={columns} rows={posts} loading={loading} />
      <Pagination page={page} pages={pages} onPageChange={setPage} />

      <AdminModal
        open={modalOpen}
        title={editing ? "Edit post" : "Create post"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <input
            required
            placeholder="Author user ID"
            value={form.author}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border"
          />
          <textarea
            required
            placeholder="Content"
            rows={4}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border"
          />
          <select
            value={form.postType}
            onChange={(e) => setForm({ ...form, postType: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border"
          >
            <option value="text">Text</option>
            <option value="media">Media</option>
            <option value="event">Event</option>
            <option value="article">Article</option>
          </select>
          <input
            placeholder="Image URL (optional)"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2 bg-linkedin-blue text-white rounded-lg text-sm font-medium disabled:opacity-50"
          >
            {saving ? "Saving..." : editing ? "Update" : "Create"}
          </button>
        </form>
      </AdminModal>

      <ConfirmDelete
        open={!!deleteId}
        title="Delete post"
        message="This post will be permanently removed."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}
