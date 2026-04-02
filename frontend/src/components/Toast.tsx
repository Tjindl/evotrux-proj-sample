import { useState, useEffect, useCallback, type ReactNode } from "react";

interface ToastData {
    id: number;
    message: string;
    type: "success" | "error" | "info";
}

let toastIdCounter = 0;
let addToastGlobal: ((message: string, type: ToastData["type"]) => void) | null = null;

/** Call from anywhere to show a toast notification. */
export function showToast(message: string, type: ToastData["type"] = "info") {
    addToastGlobal?.(message, type);
}

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<ToastData[]>([]);

    const addToast = useCallback((message: string, type: ToastData["type"]) => {
        const id = ++toastIdCounter;
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 4000);
    }, []);

    useEffect(() => {
        addToastGlobal = addToast;
        return () => {
            addToastGlobal = null;
        };
    }, [addToast]);

    return (
        <>
            {children}
            <div className="toast-container" id="toast-container">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={`toast toast-${toast.type}`}
                        id={`toast-${toast.id}`}
                    >
                        <span className="toast-icon">
                            {toast.type === "success" ? "✓" : toast.type === "error" ? "✕" : "ℹ"}
                        </span>
                        <span className="toast-message">{toast.message}</span>
                        <button
                            className="toast-close"
                            onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                            aria-label="Close"
                        >
                            ×
                        </button>
                    </div>
                ))}
            </div>
        </>
    );
}
