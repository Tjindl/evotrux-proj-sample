import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const initial = user?.username?.charAt(0).toUpperCase() ?? "?";

    return (
        <nav className="navbar" id="main-navbar">
            <div className="navbar-brand">
                <Link to="/" id="navbar-logo">
                    <span className="logo-icon">◈</span> Evotrux
                </Link>
            </div>

            <div className="navbar-links">
                {user ? (
                    <>
                        <Link to="/" id="nav-dashboard">Dashboard</Link>
                        {user.role === "shipper" && (
                            <Link to="/shipments/new" id="nav-create-shipment">New Shipment</Link>
                        )}
                        <div className="nav-divider" />
                        <div className="navbar-user" id="nav-user-info">
                            <span className="user-avatar">{initial}</span>
                            <span className="user-name">{user.username}</span>
                            <span className="role-chip">{user.role}</span>
                        </div>
                        <button onClick={handleLogout} className="btn btn-ghost" id="nav-logout">
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" id="nav-login">Login</Link>
                        <Link to="/register" id="nav-register" className="btn btn-primary btn-sm">
                            Register
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
}
