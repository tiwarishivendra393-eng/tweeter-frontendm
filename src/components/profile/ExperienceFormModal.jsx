import { useState, useEffect } from "react";
import ProfileModal from "./ProfileModal";

const emptyExperience = {
  title: "",
  company: "",
  duration: "",
  description: "",
};

export default function ExperienceFormModal({
  open,
  onClose,
  experience,
  onSave,
}) {
  const [form, setForm] = useState(emptyExperience);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isEditing = experience !== null;

  useEffect(() => {
    if (open) {
      setForm(experience ? { ...experience } : emptyExperience);
      setError("");
    }
  }, [open, experience]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProfileModal
      open={open}
      title={isEditing ? "Edit experience" : "Add experience"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        {error && <p className="text-sm text-red-400">{error}</p>}
        <input
          required
          placeholder="Title"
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
          placeholder="Duration (e.g. Jan 2021 - Present)"
          value={form.duration}
          onChange={(e) => setForm({ ...form, duration: e.target.value })}
          className="input-field w-full"
        />
        <textarea
          placeholder="Description"
          rows={4}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="input-field w-full resize-none"
        />
        <button type="submit" disabled={saving} className="btn-primary w-full disabled:opacity-50">
          {saving ? "Saving..." : "Save"}
        </button>
      </form>
    </ProfileModal>
  );
}
