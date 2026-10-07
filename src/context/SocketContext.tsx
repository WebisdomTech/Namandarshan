import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { getSocketToken } from "../utils/apiSecurity";
import { io, Socket } from "socket.io-client";
import { getApiBaseUrl } from "@/utils/api";
import { useAuth } from "./AuthContext";

interface SocketContextType {
    socket: Socket | null;
    isConnected: boolean;
    requestConnection: () => void;
}

const SocketContext = createContext<SocketContextType>({
    socket: null,
    isConnected: false,
    requestConnection: () => {},
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
    const { isUserAuthenticated } = useAuth();
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [isExplicitlyRequested, setIsExplicitlyRequested] = useState(false);
    const [pathname, setPathname] = useState(() =>
        typeof window !== 'undefined' ? window.location.pathname : ''
    );

    const requestConnection = useCallback(() => {
        setIsExplicitlyRequested(true);
    }, []);

    // Track SPA route changes so socket connects if user enters chat/consultation
    useEffect(() => {
        if (typeof window === 'undefined') return;

        const handleLocationChange = () => {
            setPathname(window.location.pathname);
        };

        window.addEventListener('popstate', handleLocationChange);

        const origPushState = history.pushState;
        const origReplaceState = history.replaceState;

        history.pushState = function (...args) {
            const ret = origPushState.apply(this, args);
            handleLocationChange();
            return ret;
        };

        history.replaceState = function (...args) {
            const ret = origReplaceState.apply(this, args);
            handleLocationChange();
            return ret;
        };

        return () => {
            window.removeEventListener('popstate', handleLocationChange);
            history.pushState = origPushState;
            history.replaceState = origReplaceState;
        };
    }, []);

    useEffect(() => {
        const isRealtimeRoute =
            pathname.startsWith('/astro') ||
            pathname.startsWith('/vedic-consultants') ||
            pathname.startsWith('/pandit-dashboard') ||
            pathname.startsWith('/devotee-dashboard');

        const shouldConnect = isUserAuthenticated || isRealtimeRoute || isExplicitlyRequested;

        if (!shouldConnect) {
            if (socket) {
                socket.disconnect();
                setSocket(null);
                setIsConnected(false);
            }
            return;
        }

        // Avoid creating duplicate connection if already connected
        if (socket) return;

        let socketServerOrigin = "";
        try {
            const apiBase = getApiBaseUrl();
            if (apiBase) {
                socketServerOrigin = new URL(apiBase).origin;
            } else {
                socketServerOrigin = window.location.origin;
            }
        } catch (error) {
            console.error("[SocketContext] Failed to parse API base URL, falling back to window origin:", error);
            socketServerOrigin = window.location.origin;
        }

        const token = typeof window !== 'undefined' ? (localStorage.getItem('userToken') || localStorage.getItem('token') || '') : '';
        const socketInstance = io(socketServerOrigin, {
<<<<<<< HEAD
            auth: { token },
            extraHeaders: token ? { Authorization: `Bearer ${token}` } : undefined,
=======
            auth: (cb) => cb({ token: getSocketToken() }),
>>>>>>> 1dc602482f44cc76a79e17ac37f5814d87ef5e26
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
            transports: ['websocket', 'polling'], // Force try websocket first
            withCredentials: true
        });

        socketInstance.on("connect", () => {
            setIsConnected(true);
            if (import.meta.env.DEV) {
                console.log("[SocketContext] Connected to server:", socketInstance.id);
            }
        });

        socketInstance.on("connect_error", (error) => {
            if (import.meta.env.DEV) {
                console.error("[SocketContext] Connection Error:", error.message);
            }
            setIsConnected(false);
        });

        socketInstance.on("disconnect", () => {
            setIsConnected(false);
            if (import.meta.env.DEV) {
                console.log("[SocketContext] Disconnected from server.");
            }
        });

        setSocket(socketInstance);

        return () => {
            socketInstance.disconnect();
            setSocket(null);
            setIsConnected(false);
        };
    }, [isUserAuthenticated, pathname, isExplicitlyRequested]);

    return (
        <SocketContext.Provider value={{ socket, isConnected, requestConnection }}>
            {children}
        </SocketContext.Provider>
    );
};
