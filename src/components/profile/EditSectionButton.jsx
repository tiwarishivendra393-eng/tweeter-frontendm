import { Pencil } from "lucide-react";

export default function EditSectionButton({ onClick, label = "Edit" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 text-sm text-linkedin-muted hover:text-linkedin-blue transition-colors"
    >
      <Pencil className="w-4 h-4" />
      {label}
    </button>
  );
}
