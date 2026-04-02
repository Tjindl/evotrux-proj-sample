import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { ReactNode } from "react";

interface Props {
    children: ReactNode;
    requireRole?: "shipper" | "carrier";
}

export default function ProtectedRoute({ children, requireRole }: Props) {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="loading-screen"><div className="spinner" /></div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (requireRole && user.role !== requireRole) {
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
}
