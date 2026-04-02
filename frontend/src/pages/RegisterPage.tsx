import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AxiosError } from "axios";
import type { ApiError } from "../types";

export default function RegisterPage() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<"shipper" | "carrier">("shipper");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await register({ username, email, password, role });
            navigate("/");
        } catch (err) {
            const axiosErr = err as AxiosError<ApiError>;
            const data = axiosErr.response?.data;
            if (data) {
                const messages = Object.entries(data)
                    .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
                    .join("; ");
                setError(messages);
            } else {
                setError("Registration failed. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page" id="register-page">
            <div className="auth-card glass">
                <div className="auth-header">
                    <span className="auth-logo">◈</span>
                    <h1>Create account</h1>
                    <p>Join Evotrux as a shipper or carrier</p>
                </div>

                {error && <div className="alert alert-error">{error}</div>}

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="register-username">Username</label>
                        <input
                            id="register-username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Choose a username"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="register-email">Email</label>
                        <input
                            id="register-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="register-password">Password</label>
                        <input
                            id="register-password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min 6 characters"
                            required
                            minLength={6}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="register-role">I am a</label>
                        <div className="role-selector" id="register-role">
                            <button
                                type="button"
                                className={`role-btn ${role === "shipper" ? "active" : ""}`}
                                onClick={() => setRole("shipper")}
                                id="role-shipper"
                            >
                                <span className="role-icon">📦</span>
                                Shipper
                            </button>
                            <button
                                type="button"
                                className={`role-btn ${role === "carrier" ? "active" : ""}`}
                                onClick={() => setRole("carrier")}
                                id="role-carrier"
                            >
                                <span className="role-icon">🚛</span>
                                Carrier
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary btn-block"
                        disabled={loading}
                        id="register-submit"
                    >
                        {loading ? "Creating account…" : "Create Account"}
                    </button>
                </form>

                <p className="auth-footer">
                    Already have an account?{" "}
                    <Link to="/login" id="register-login-link">Sign in</Link>
                </p>
            </div>
        </div>
    );
}
