import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useShipments } from "../hooks/useShipments";
import StatusBadge from "../components/StatusBadge";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import type { Shipment } from "../types";

type FilterTab = "all" | "pending" | "active" | "delivered";

const TABS: { key: FilterTab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "active", label: "Active" },
    { key: "delivered", label: "Delivered" },
];

export default function DashboardPage() {
    const { user } = useAuth();
    const { shipments, loading, error, fetchShipments } = useShipments();
    const [activeTab, setActiveTab] = useState<FilterTab>("all");

    // Derive stats from data
    const stats = useMemo(() => {
        const counts = { total: shipments.length, pending: 0, active: 0, delivered: 0 };
        for (const s of shipments) {
            if (s.status in counts) counts[s.status as keyof Omit<typeof counts, "total">]++;
        }
        return counts;
    }, [shipments]);

    const filtered: Shipment[] = useMemo(
        () => (activeTab === "all" ? shipments : shipments.filter((s) => s.status === activeTab)),
        [shipments, activeTab]
    );

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} onRetry={fetchShipments} />;

    return (
        <div className="dashboard" id="dashboard-page">
            <div className="dashboard-header">
                <div>
                    <h1>Shipments</h1>
                    <p className="subtitle">
                        {user?.role === "shipper"
                            ? "Manage your freight shipments"
                            : "Browse available shipments"}
                    </p>
                </div>
                {user?.role === "shipper" && (
                    <Link to="/shipments/new" className="btn btn-primary" id="dashboard-create">
                        + New Shipment
                    </Link>
                )}
            </div>

            {/* Stats bar */}
            <div className="stats-bar" id="stats-bar">
                <div className="stat-card glass" id="stat-total">
                    <span className="stat-value">{stats.total}</span>
                    <span className="stat-label">Total</span>
                </div>
                <div className="stat-card glass stat-pending" id="stat-pending">
                    <span className="stat-value">{stats.pending}</span>
                    <span className="stat-label">Pending</span>
                </div>
                <div className="stat-card glass stat-active" id="stat-active">
                    <span className="stat-value">{stats.active}</span>
                    <span className="stat-label">Active</span>
                </div>
                <div className="stat-card glass stat-delivered" id="stat-delivered">
                    <span className="stat-value">{stats.delivered}</span>
                    <span className="stat-label">Delivered</span>
                </div>
            </div>

            {/* Filter tabs */}
            <div className="filter-tabs" id="filter-tabs">
                {TABS.map((tab) => (
                    <button
                        key={tab.key}
                        className={`filter-tab ${activeTab === tab.key ? "active" : ""}`}
                        onClick={() => setActiveTab(tab.key)}
                        id={`tab-${tab.key}`}
                    >
                        {tab.label}
                        {tab.key !== "all" && (
                            <span className="tab-count">{stats[tab.key as keyof typeof stats]}</span>
                        )}
                    </button>
                ))}
            </div>

            {filtered.length === 0 ? (
                <div className="empty-state glass" id="dashboard-empty">
                    <div className="empty-icon">📦</div>
                    <h3>No shipments found</h3>
                    <p>
                        {activeTab !== "all"
                            ? `No ${activeTab} shipments at the moment.`
                            : user?.role === "shipper"
                                ? "Create your first shipment to get started."
                                : "No shipments available at the moment."}
                    </p>
                </div>
            ) : (
                <div className="shipment-grid">
                    {filtered.map((shipment) => (
                        <Link
                            to={`/shipments/${shipment.id}`}
                            key={shipment.id}
                            className="shipment-card glass"
                            id={`shipment-card-${shipment.id}`}
                        >
                            <div className="shipment-card-header">
                                <span className="shipment-id">#{shipment.id}</span>
                                <StatusBadge status={shipment.status} />
                            </div>

                            <div className="shipment-route">
                                <div className="route-point">
                                    <span className="route-dot origin" />
                                    <span>{shipment.origin}</span>
                                </div>
                                <div className="route-line" />
                                <div className="route-point">
                                    <span className="route-dot destination" />
                                    <span>{shipment.destination}</span>
                                </div>
                            </div>

                            <div className="shipment-card-footer">
                                <span className="weight">
                                    ⚖ {Number(shipment.weight_kg).toLocaleString()} kg
                                </span>
                                <span className="date">
                                    {new Date(shipment.created_at).toLocaleDateString()}
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
