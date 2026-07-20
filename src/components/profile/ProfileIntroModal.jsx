import { useState, useEffect, useRef } from "react";
import { Image } from "lucide-react";
import * as postsApi from "../../api/posts.api";
import ProfileModal from "./ProfileModal";

export default function ProfileIntroModal({ open, onClose, user, onSave }) {
  const [form, setForm] = useState({
    name: "",
    username: "",
    headline: "",
    location: "",
    avatar: "",
    coverPhoto: "",
  });
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [coverError, setCoverError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const avatarInputRef = useRef(null);
  const coverInputRef = useRef(null);

  useEffect(() => {
    if (open && user) {
      setForm({
        name: user.name || "",
        username: user.username || "",
        headline: user.headline || "",
        location: user.location || "",
        avatar: user.avatar || "",
        coverPhoto: user.coverPhoto || "",
      });
      setAvatarPreview(user.avatar || null);
      setCoverPreview(user.coverPhoto || null);
      setAvatarError("");
      setCoverError("");
      setError("");
    }
  }, [open, user]);

  const handleImageUpload = async (file, field) => {
    const setUploading = field === "avatar" ? setUploadingAvatar : setUploadingCover;
    const setFieldError = field === "avatar" ? setAvatarError : setCoverError;
    const setPreview = field === "avatar" ? setAvatarPreview : setCoverPreview;

    setUploading(true);
    setFieldError("");
    try {
      const res = await postsApi.uploadImage(file);
      const url = res.data.url;
      setForm((prev) => ({ ...prev, [field]: url }));
      setPreview(URL.createObjectURL(file));
    } catch (err) {
      setFieldError(err.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleAvatarSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await handleImageUpload(file, "avatar");
    e.target.value = "";
  };

  const handleCoverSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await handleImageUpload(file, "coverPhoto");
    e.target.value = "";
  };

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
    <ProfileModal open={open} title="Edit intro" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-sm text-red-400">{error}</p>}
        <input
          required
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="input-field w-full"
        />
        <div>
          <input
            required
            placeholder="Username"
            value={form.username}
            onChange={(e) =>
              setForm({
                ...form,
                username: e.target.value.toLowerCase().replace(/\s/g, "_"),
              })
            }
            className="input-field w-full"
          />
          <p className="text-[11px] text-linkedin-muted mt-1">
            Unique username · letters, numbers, underscore
          </p>
        </div>
        <input
          placeholder="Headline"
          value={form.headline}
          onChange={(e) => setForm({ ...form, headline: e.target.value })}
          className="input-field w-full"
        />
        <input
          placeholder="Location"
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
          className="input-field w-full"
        />

        <div className="space-y-2">
          <p className="text-sm font-medium text-linkedin-text">Profile photo</p>
          {avatarPreview && (
            <img
              src={avatarPreview}
              alt="Profile preview"
              className="w-24 h-24 rounded-full object-cover border border-linkedin-border"
            />
          )}
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarSelect}
          />
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            disabled={uploadingAvatar}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-linkedin-border text-linkedin-text hover:bg-cream-highlight disabled:opacity-50"
          >
            <Image className="w-4 h-4" />
            {uploadingAvatar ? "Uploading..." : "Upload profile photo"}
          </button>
          {avatarError && <p className="text-xs text-red-400">{avatarError}</p>}
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-linkedin-text">Cover photo</p>
          {coverPreview && (
            <img
              src={coverPreview}
              alt="Cover preview"
              className="w-full h-24 rounded-lg object-cover border border-linkedin-border"
            />
          )}
          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleCoverSelect}
          />
          <button
            type="button"
            onClick={() => coverInputRef.current?.click()}
            disabled={uploadingCover}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-linkedin-border text-linkedin-text hover:bg-cream-highlight disabled:opacity-50"
          >
            <Image className="w-4 h-4" />
            {uploadingCover ? "Uploading..." : "Upload cover photo"}
          </button>
          {coverError && <p className="text-xs text-red-400">{coverError}</p>}
        </div>

        <button type="submit" disabled={saving || uploadingAvatar || uploadingCover} className="btn-primary w-full disabled:opacity-50">
          {saving ? "Saving..." : "Save"}
        </button>
      </form>
    </ProfileModal>
  );
}
