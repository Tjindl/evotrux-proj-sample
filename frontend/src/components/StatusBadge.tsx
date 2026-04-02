interface StatusBadgeProps {
    status: "pending" | "active" | "delivered";
}

const CONFIG: Record<
    StatusBadgeProps["status"],
    { label: string; icon: string }
> = {
    pending: { label: "Pending", icon: "◉" },
    active: { label: "Active", icon: "▸" },
    delivered: { label: "Delivered", icon: "✓" },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
    const { label, icon } = CONFIG[status];
    return (
        <span className={`status-badge status-${status}`} id={`badge-${status}`}>
            <span className="badge-icon">{icon}</span>
            {label}
        </span>
    );
}
