export default function Badge({ count, className = "" }) {
  if (!count || count <= 0) return null;
  return (
    <span
      className={`absolute top-0 right-0 min-w-[18px] h-[18px] px-1 bg-linkedin-blue text-white text-[10px] rounded-full flex items-center justify-center font-semibold ${className}`}
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}
