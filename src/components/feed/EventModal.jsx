import { useState } from "react";

export default function EventModal({ open, onClose, onSubmit }) {
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [description, setDescription] = useState("");

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!description.trim()) return;
    onSubmit({
      content: description.trim(),
      postType: "event",
      eventDate,
      eventLocation,
    });
    setEventDate("");
    setEventLocation("");
    setDescription("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40">
      <div className="bg-cream-card rounded-xl border border-linkedin-border w-full max-w-md shadow-xl">
        <div className="px-5 py-4 border-b border-linkedin-border">
          <h2 className="font-semibold text-linkedin-text">Create an event</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this event about?"
              required
              className="w-full px-3 py-2 text-sm border border-linkedin-border rounded-lg bg-cream-highlight/30 outline-none focus:ring-2 focus:ring-linkedin-blue/25 min-h-[80px] resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Date & time</label>
            <input
              type="datetime-local"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-linkedin-border rounded-lg bg-cream-highlight/30 outline-none focus:ring-2 focus:ring-linkedin-blue/25"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Location</label>
            <input
              type="text"
              value={eventLocation}
              onChange={(e) => setEventLocation(e.target.value)}
              placeholder="Online or address"
              className="w-full px-3 py-2 text-sm border border-linkedin-border rounded-lg bg-cream-highlight/30 outline-none focus:ring-2 focus:ring-linkedin-blue/25"
            />
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold rounded-full border border-linkedin-border hover:bg-cream-highlight"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold rounded-full bg-linkedin-blue text-white hover:bg-linkedin-blue-dark"
            >
              Post event
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
