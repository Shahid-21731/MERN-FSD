const COLORS = { DRAFT: "#2a5bd7", PENDING: "#d98a00", APPROVED: "#2e8b3d", REJECTED: "#c62828", CANCELLED: "#6b7280" };

export default function StatusBadge({ status }) {
  return (
    <span className="badge" style={{ background: COLORS[status] || "#6b7280" }}>
      {status}
    </span>
  );
}
