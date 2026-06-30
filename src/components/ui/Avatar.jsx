const sizes = {
  sm: "w-8 h-8",
  md: "w-10 h-10",
  lg: "w-14 h-14",
  xl: "w-24 h-24",
};

export default function Avatar({ src, alt, size = "md", className = "" }) {
  return (
    <img
      src={src}
      alt={alt || ""}
      className={`${sizes[size]} rounded-full object-cover ring-2 ring-linkedin-border ${className}`}
    />
  );
}
