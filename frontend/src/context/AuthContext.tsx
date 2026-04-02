import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    type ReactNode,
} from "react";
import api from "../services/api";
import type {
    User,
    AuthTokens,
    AuthResponse,
    RegisterPayload,
    LoginPayload,
} from "../types";

interface AuthContextType {
    user: User | null;
    tokens: AuthTokens | null;
    loading: boolean;
    login: (payload: LoginPayload) => Promise<void>;
    register: (payload: RegisterPayload) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function safeParse<T>(key: string): T | null {
    try {
        const raw = localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : null;
    } catch {
        localStorage.removeItem(key);
        return null;
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [tokens, setTokens] = useState<AuthTokens | null>(null);
    const [loading, setLoading] = useState(true);

    // Hydrate from localStorage on mount
    useEffect(() => {
        const storedUser = safeParse<User>("user");
        const storedTokens = safeParse<AuthTokens>("tokens");
        if (storedUser && storedTokens) {
            setUser(storedUser);
            setTokens(storedTokens);
        }
        setLoading(false);
    }, []);

    const saveAuth = useCallback((data: AuthResponse) => {
        setUser(data.user);
        setTokens(data.tokens);
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("tokens", JSON.stringify(data.tokens));
    }, []);

    const login = useCallback(async (payload: LoginPayload) => {
        const { data } = await api.post<AuthResponse>("/auth/login/", payload);
        saveAuth(data);
    }, [saveAuth]);

    const register = useCallback(async (payload: RegisterPayload) => {
        const { data } = await api.post<AuthResponse>("/auth/register/", payload);
        saveAuth(data);
    }, [saveAuth]);

    const logout = useCallback(() => {
        setUser(null);
        setTokens(null);
        localStorage.removeItem("user");
        localStorage.removeItem("tokens");
    }, []);

    return (
        <AuthContext.Provider value={{ user, tokens, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextType {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
    return ctx;
}
