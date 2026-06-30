import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import * as adminApi from "../../api/admin.api";
import AdminTable from "../../components/admin/AdminTable";
import AdminModal from "../../components/admin/AdminModal";
import ConfirmDelete from "../../components/admin/ConfirmDelete";
import Pagination from "../../components/admin/Pagination";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  role: "user",
  headline: "",
  location: "",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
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

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getUsers({ page, limit: 15, search: search || undefined });
      setUsers(res.data.users);
      setPages(res.data.pagination.pages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (user) => {
    setEditing(user);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role || "user",
      headline: user.headline || "",
      location: user.location || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = { ...form };
      if (editing && !payload.password) delete payload.password;

      if (editing) {
        await adminApi.updateUser(editing.id, payload);
      } else {
        await adminApi.createUser(payload);
      }
      setModalOpen(false);
      fetchUsers();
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
      await adminApi.deleteUser(deleteId);
      setDeleteId(null);
      fetchUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    {
      key: "role",
      label: "Role",
      render: (row) => (
        <span
          className={`px-2 py-0.5 rounded text-xs font-medium ${
            row.role === "admin"
              ? "bg-linkedin-blue text-white"
              : "bg-cream-highlight text-linkedin-muted"
          }`}
        >
          {row.role || "user"}
        </span>
      ),
    },
    { key: "headline", label: "Headline", render: (row) => row.headline || "—" },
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
          <h2 className="text-xl font-semibold">Users</h2>
          <p className="text-sm text-linkedin-muted">Manage user accounts and roles</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-1.5 px-4 py-2 bg-linkedin-blue text-white rounded-lg text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add user
        </button>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full max-w-sm px-3 py-2 text-sm rounded-lg border border-linkedin-border bg-cream-card"
        />
      </div>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      <AdminTable columns={columns} rows={users} loading={loading} />
      <Pagination page={page} pages={pages} onPageChange={setPage} />

      <AdminModal
        open={modalOpen}
        title={editing ? "Edit user" : "Create user"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <input
            required
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border"
          />
          <input
            type="password"
            placeholder={editing ? "New password (optional)" : "Password"}
            required={!editing}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border"
          />
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border"
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <input
            placeholder="Headline"
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border"
          />
          <input
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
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
        title="Delete user"
        message="This will permanently delete the user and their related data."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}
