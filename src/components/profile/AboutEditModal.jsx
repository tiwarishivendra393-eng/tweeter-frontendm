import { useState, useEffect } from "react";
import ProfileModal from "./ProfileModal";

export default function AboutEditModal({ open, onClose, about, onSave }) {
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setText(about || "");
      setError("");
    }
  }, [open, about]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave(text);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProfileModal open={open} title="Edit about" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        {error && <p className="text-sm text-red-400">{error}</p>}
        <textarea
          placeholder="Tell others about yourself..."
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="input-field w-full resize-none"
        />
        <button type="submit" disabled={saving} className="btn-primary w-full disabled:opacity-50">
          {saving ? "Saving..." : "Save"}
        </button>
      </form>
    </ProfileModal>
  );
}
