import { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import type {
    Shipment,
    ShipmentDetail,
    ShipmentCreatePayload,
    PaginatedResponse,
} from "../types";

export function useShipments() {
    const [shipments, setShipments] = useState<Shipment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchShipments = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await api.get<PaginatedResponse<Shipment>>("/shipments/");
            setShipments(data.results);
        } catch (err) {
            setError("Failed to load shipments.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchShipments();
    }, [fetchShipments]);

    const createShipment = async (payload: ShipmentCreatePayload) => {
        const { data } = await api.post<Shipment>("/shipments/", payload);
        setShipments((prev) => [data, ...prev]);
        return data;
    };

    return { shipments, loading, error, fetchShipments, createShipment };
}

export function useShipmentDetail(id: number | string) {
    const [shipment, setShipment] = useState<ShipmentDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchShipment = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await api.get<ShipmentDetail>(`/shipments/${id}/`);
            setShipment(data);
        } catch {
            setError("Failed to load shipment details.");
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchShipment();
    }, [fetchShipment]);

    const acceptQuote = async (quoteId: number) => {
        const { data } = await api.post<ShipmentDetail>(
            `/shipments/${id}/accept_quote/`,
            { quote_id: quoteId }
        );
        setShipment(data);
        return data;
    };

    const markDelivered = async () => {
        const { data } = await api.post<ShipmentDetail>(
            `/shipments/${id}/mark_delivered/`
        );
        setShipment(data);
        return data;
    };

    return { shipment, loading, error, fetchShipment, acceptQuote, markDelivered };
}
