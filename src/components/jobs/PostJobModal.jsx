import { useState } from "react";

const emptyForm = {
  title: "",
  company: "",
  location: "",
  type: "Full-time",
  salary: "",
  description: "",
  companyLogo: "",
};

export default function PostJobModal({ open, onClose, onPosted }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onPosted(form);
      setForm(emptyForm);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative bg-cream-card rounded-xl border border-linkedin-border shadow-xl shadow-black/40 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-linkedin-border">
          <h2 className="text-lg font-semibold">Post a job</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-linkedin-muted hover:text-linkedin-text text-xl leading-none"
          >
            &times;
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          {error && <p className="text-sm text-red-400">{error}</p>}
          <input
            required
            placeholder="Job title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-field w-full"
          />
          <input
            required
            placeholder="Company"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            className="input-field w-full"
          />
          <input
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="input-field w-full"
          />
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="input-field w-full"
          >
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
          </select>
          <input
            placeholder="Salary range"
            value={form.salary}
            onChange={(e) => setForm({ ...form, salary: e.target.value })}
            className="input-field w-full"
          />
          <input
            placeholder="Company logo URL (optional)"
            value={form.companyLogo}
            onChange={(e) => setForm({ ...form, companyLogo: e.target.value })}
            className="input-field w-full"
          />
          <textarea
            required
            placeholder="Job description"
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-field w-full resize-none"
          />
          <button
            type="submit"
            disabled={saving}
            className="btn-primary w-full disabled:opacity-50"
          >
            {saving ? "Posting..." : "Post job"}
          </button>
        </form>
      </div>
    </div>
  );
}
