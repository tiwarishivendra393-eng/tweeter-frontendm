import { useState, useEffect } from "react";
import ProfileModal from "./ProfileModal";

const emptyEducation = {
  school: "",
  degree: "",
  years: "",
};

export default function EducationFormModal({
  open,
  onClose,
  education,
  onSave,
}) {
  const [form, setForm] = useState(emptyEducation);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isEditing = education !== null;

  useEffect(() => {
    if (open) {
      setForm(education ? { ...education } : emptyEducation);
      setError("");
    }
  }, [open, education]);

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
      title={isEditing ? "Edit education" : "Add education"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        {error && <p className="text-sm text-red-400">{error}</p>}
        <input
          required
          placeholder="School"
          value={form.school}
          onChange={(e) => setForm({ ...form, school: e.target.value })}
          className="input-field w-full"
        />
        <input
          placeholder="Degree"
          value={form.degree}
          onChange={(e) => setForm({ ...form, degree: e.target.value })}
          className="input-field w-full"
        />
        <input
          placeholder="Years (e.g. 2013 - 2017)"
          value={form.years}
          onChange={(e) => setForm({ ...form, years: e.target.value })}
          className="input-field w-full"
        />
        <button type="submit" disabled={saving} className="btn-primary w-full disabled:opacity-50">
          {saving ? "Saving..." : "Save"}
        </button>
      </form>
    </ProfileModal>
  );
}
