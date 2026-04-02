import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useShipments } from "../hooks/useShipments";
import { AxiosError } from "axios";
import type { ApiError } from "../types";

export default function CreateShipmentPage() {
    const navigate = useNavigate();
    const { createShipment } = useShipments();

    const [origin, setOrigin] = useState("");
    const [destination, setDestination] = useState("");
    const [weightKg, setWeightKg] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const shipment = await createShipment({
                origin,
                destination,
                weight_kg: weightKg,
            });
            navigate(`/shipments/${shipment.id}`);
        } catch (err) {
            const axiosErr = err as AxiosError<ApiError>;
            const data = axiosErr.response?.data;
            if (data) {
                const messages = Object.entries(data)
                    .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
                    .join("; ");
                setError(messages);
            } else {
                setError("Failed to create shipment.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-page" id="create-shipment-page">
            <div className="create-card glass">
                <h1>Create Shipment</h1>
                <p className="subtitle">Enter your freight details below</p>

                {error && <div className="alert alert-error">{error}</div>}

                <form onSubmit={handleSubmit} className="create-form">
                    <div className="form-group">
                        <label htmlFor="shipment-origin">Origin</label>
                        <input
                            id="shipment-origin"
                            type="text"
                            value={origin}
                            onChange={(e) => setOrigin(e.target.value)}
                            placeholder="e.g. Toronto, ON"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="shipment-destination">Destination</label>
                        <input
                            id="shipment-destination"
                            type="text"
                            value={destination}
                            onChange={(e) => setDestination(e.target.value)}
                            placeholder="e.g. Vancouver, BC"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="shipment-weight">Weight (kg)</label>
                        <input
                            id="shipment-weight"
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={weightKg}
                            onChange={(e) => setWeightKg(e.target.value)}
                            placeholder="e.g. 15000"
                            required
                        />
                    </div>

                    <div className="form-actions">
                        <button
                            type="button"
                            onClick={() => navigate("/")}
                            className="btn btn-ghost"
                            id="cancel-create"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn btn-primary"
                            id="submit-shipment"
                        >
                            {loading ? "Creating…" : "Create Shipment"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
