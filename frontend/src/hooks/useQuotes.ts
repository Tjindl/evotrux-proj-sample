import { useState, useCallback } from "react";
import api from "../services/api";
import type { Quote, QuoteCreatePayload } from "../types";

export function useQuotes(shipmentId?: number | string) {
    const [quotes, setQuotes] = useState<Quote[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchQuotes = useCallback(async () => {
        if (!shipmentId) return;
        setLoading(true);
        setError(null);
        try {
            const { data } = await api.get<{ results: Quote[] }>(
                `/quotes/?shipment=${shipmentId}`
            );
            setQuotes(data.results ?? data as unknown as Quote[]);
        } catch {
            setError("Failed to load quotes.");
        } finally {
            setLoading(false);
        }
    }, [shipmentId]);

    const submitQuote = async (payload: QuoteCreatePayload) => {
        const { data } = await api.post<Quote>("/quotes/", payload);
        setQuotes((prev) => [data, ...prev]);
        return data;
    };

    return { quotes, loading, error, fetchQuotes, submitQuote };
}
