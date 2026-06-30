export default function Card({ className = "", children, hover = false }) {
  return (
    <div className={`ui-card ${hover ? "" : ""} ${className}`}>{children}</div>
  );
}
