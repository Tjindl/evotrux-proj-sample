import { useParams, useNavigate } from "react-router-dom";
import { useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { useShipmentDetail } from "../hooks/useShipments";
import { useQuotes } from "../hooks/useQuotes";
import StatusBadge from "../components/StatusBadge";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import { showToast } from "../components/Toast";
import { AxiosError } from "axios";
import type { ApiError } from "../types";

const STEPS: ("pending" | "active" | "delivered")[] = ["pending", "active", "delivered"];
const STEP_LABELS: Record<string, string> = {
    pending: "Created",
    active: "In Transit",
    delivered: "Delivered",
};

export default function ShipmentDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { shipment, loading, error, fetchShipment, acceptQuote, markDelivered } =
        useShipmentDetail(id!);
    const { submitQuote } = useQuotes(Number(id));

    // Quote form state (carriers)
    const [quoteAmount, setQuoteAmount] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [formSuccess, setFormSuccess] = useState<string | null>(null);

    // Action loading
    const [actionLoading, setActionLoading] = useState(false);

    if (loading) return <LoadingSpinner />;
    if (error || !shipment)
        return <ErrorMessage message={error || "Not found"} onRetry={fetchShipment} />;

    const currentStepIndex = STEPS.indexOf(shipment.status);

    const handleSubmitQuote = async (e: FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setFormError(null);
        setFormSuccess(null);
        try {
            await submitQuote({ shipment: shipment.id, amount: quoteAmount });
            setFormSuccess("Quote submitted successfully!");
            setQuoteAmount("");
            fetchShipment();
            showToast("Quote submitted!", "success");
        } catch (err) {
            const axiosErr = err as AxiosError<ApiError>;
            setFormError(axiosErr.response?.data?.detail ?? "Failed to submit quote.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleAcceptQuote = async (quoteId: number) => {
        setActionLoading(true);
        try {
            await acceptQuote(quoteId);
            showToast("Quote accepted — shipment is now active!", "success");
        } catch (err) {
            const axiosErr = err as AxiosError<ApiError>;
            showToast(axiosErr.response?.data?.detail ?? "Failed to accept quote.", "error");
        } finally {
            setActionLoading(false);
        }
    };

    const handleMarkDelivered = async () => {
        setActionLoading(true);
        try {
            await markDelivered();
            showToast("Shipment marked as delivered!", "success");
        } catch (err) {
            const axiosErr = err as AxiosError<ApiError>;
            showToast(
                axiosErr.response?.data?.detail ?? "Failed to mark as delivered.",
                "error"
            );
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <div className="detail-page" id="shipment-detail-page">
            <button
                onClick={() => navigate("/")}
                className="btn btn-ghost back-btn"
                id="back-btn"
            >
                ← Back to Dashboard
            </button>

            <div className="detail-header glass">
                <div className="detail-title">
                    <h1>Shipment #{shipment.id}</h1>
                    <StatusBadge status={shipment.status} />
                </div>

                <div className="detail-meta">
                    <span>
                        Created by <strong>{shipment.shipper.username}</strong>
                    </span>
                    <span>{new Date(shipment.created_at).toLocaleDateString()}</span>
                </div>

                {/* Status timeline */}
                <div className="status-timeline" id="status-timeline">
                    {STEPS.map((step, i) => (
                        <div
                            key={step}
                            className={`timeline-step ${i <= currentStepIndex ? "completed" : ""
                                } ${i === currentStepIndex ? "current" : ""}`}
                        >
                            <div className="timeline-dot" />
                            <span className="timeline-label">{STEP_LABELS[step]}</span>
                            {i < STEPS.length - 1 && <div className="timeline-connector" />}
                        </div>
                    ))}
                </div>
            </div>

            <div className="detail-grid">
                {/* Route info */}
                <div className="detail-section glass" id="shipment-route-info">
                    <h2>Route Details</h2>
                    <div className="detail-route">
                        <div className="route-info-block">
                            <span className="label">Origin</span>
                            <span className="value">{shipment.origin}</span>
                        </div>
                        <div className="route-arrow">→</div>
                        <div className="route-info-block">
                            <span className="label">Destination</span>
                            <span className="value">{shipment.destination}</span>
                        </div>
                    </div>
                    <div className="detail-weight">
                        <span className="label">Weight</span>
                        <span className="value">
                            {Number(shipment.weight_kg).toLocaleString()} kg
                        </span>
                    </div>
                </div>

                {/* Payment info */}
                {shipment.payment && (
                    <div className="detail-section glass" id="shipment-payment-info">
                        <h2>Payment</h2>
                        <div className="payment-info">
                            <div>
                                <span className="label">Amount</span>
                                <span className="value price">
                                    ${Number(shipment.payment.amount).toLocaleString()}
                                </span>
                            </div>
                            <div>
                                <span className="label">Status</span>
                                <span
                                    className={`payment-status ${shipment.payment.status}`}
                                >
                                    {shipment.payment.status === "paid"
                                        ? "✓ Paid"
                                        : "Unpaid"}
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Actions */}
                {user?.role === "shipper" && shipment.status === "active" && (
                    <div className="detail-section glass" id="shipment-actions">
                        <h2>Actions</h2>
                        <button
                            onClick={handleMarkDelivered}
                            disabled={actionLoading}
                            className="btn btn-success btn-block"
                            id="mark-delivered-btn"
                        >
                            {actionLoading ? "Updating…" : "✓ Mark as Delivered"}
                        </button>
                    </div>
                )}
            </div>

            {/* Quotes section */}
            <div className="quotes-section glass" id="quotes-section">
                <h2>
                    Quotes{" "}
                    <span className="quote-count">
                        {shipment.quotes?.length ?? 0}
                    </span>
                </h2>

                {shipment.quotes && shipment.quotes.length > 0 ? (
                    <div className="quotes-list">
                        {shipment.quotes.map((quote) => (
                            <div
                                key={quote.id}
                                className="quote-row"
                                id={`quote-${quote.id}`}
                            >
                                <div className="quote-info">
                                    <span className="quote-carrier-avatar">
                                        {quote.carrier.username.charAt(0).toUpperCase()}
                                    </span>
                                    <div className="quote-details">
                                        <span className="quote-carrier">
                                            {quote.carrier.username}
                                        </span>
                                        <span className="quote-date">
                                            {new Date(
                                                quote.submitted_at
                                            ).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <span className="quote-amount">
                                        ${Number(quote.amount).toLocaleString()}
                                    </span>
                                </div>
                                {user?.role === "shipper" &&
                                    shipment.status === "pending" && (
                                        <button
                                            onClick={() => handleAcceptQuote(quote.id)}
                                            disabled={actionLoading}
                                            className="btn btn-primary btn-sm"
                                            id={`accept-quote-${quote.id}`}
                                        >
                                            Accept
                                        </button>
                                    )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="no-quotes">No quotes submitted yet.</p>
                )}

                {/* Submit quote form (carriers only) */}
                {user?.role === "carrier" && shipment.status === "pending" && (
                    <form
                        onSubmit={handleSubmitQuote}
                        className="quote-form"
                        id="quote-form"
                    >
                        <h3>Submit a Quote</h3>
                        {formError && (
                            <div className="alert alert-error">{formError}</div>
                        )}
                        {formSuccess && (
                            <div className="alert alert-success">{formSuccess}</div>
                        )}
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="quote-amount">Amount ($)</label>
                                <input
                                    id="quote-amount"
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    value={quoteAmount}
                                    onChange={(e) => setQuoteAmount(e.target.value)}
                                    placeholder="e.g. 5000.00"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="btn btn-primary"
                                id="submit-quote-btn"
                            >
                                {submitting ? "Submitting…" : "Submit Quote"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
