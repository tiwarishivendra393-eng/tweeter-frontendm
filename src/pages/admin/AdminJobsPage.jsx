import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import * as adminApi from "../../api/admin.api";
import AdminTable from "../../components/admin/AdminTable";
import AdminModal from "../../components/admin/AdminModal";
import ConfirmDelete from "../../components/admin/ConfirmDelete";
import Pagination from "../../components/admin/Pagination";

const emptyForm = {
  title: "",
  company: "",
  location: "",
  type: "Full-time",
  description: "",
  salary: "",
  companyLogo: "",
};

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState([]);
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

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getJobs({ page, limit: 15, search: search || undefined });
      setJobs(res.data.jobs);
      setPages(res.data.pagination.pages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (job) => {
    setEditing(job);
    setForm({
      title: job.title,
      company: job.company,
      location: job.location || "",
      type: job.type || "Full-time",
      description: job.description || "",
      salary: job.salary || "",
      companyLogo: job.companyLogo || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await adminApi.updateJob(editing.id, form);
      } else {
        await adminApi.createJob(form);
      }
      setModalOpen(false);
      fetchJobs();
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
      await adminApi.deleteJob(deleteId);
      setDeleteId(null);
      fetchJobs();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "title", label: "Title" },
    { key: "company", label: "Company" },
    { key: "location", label: "Location" },
    { key: "type", label: "Type" },
    { key: "salary", label: "Salary", render: (row) => row.salary || "—" },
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
          <h2 className="text-xl font-semibold">Jobs</h2>
          <p className="text-sm text-linkedin-muted">Manage job listings</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-1.5 px-4 py-2 bg-linkedin-blue text-white rounded-lg text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add job
        </button>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search title or company..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full max-w-sm px-3 py-2 text-sm rounded-lg border border-linkedin-border bg-cream-card"
        />
      </div>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      <AdminTable columns={columns} rows={jobs} loading={loading} />
      <Pagination page={page} pages={pages} onPageChange={setPage} />

      <AdminModal
        open={modalOpen}
        title={editing ? "Edit job" : "Create job"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border" />
          <input required placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border" />
          <input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border" />
          <input placeholder="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border" />
          <input placeholder="Salary" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border" />
          <textarea placeholder="Description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-linkedin-border" />
          <button type="submit" disabled={saving} className="w-full py-2 bg-linkedin-blue text-white rounded-lg text-sm font-medium disabled:opacity-50">
            {saving ? "Saving..." : editing ? "Update" : "Create"}
          </button>
        </form>
      </AdminModal>

      <ConfirmDelete
        open={!!deleteId}
        title="Delete job"
        message="This job and its applications will be removed."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleting}
      />
    </div>
  );
}
