import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getLoginUrl } from "@/utils/authRouting";

const ProtectedRoute = ({
    redirectPath = "/login",
    authType = "user"
}: {
    redirectPath?: string;
    authType?: 'user' | 'admin';
}) => {
    const { isUserAuthenticated, isAdminAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    console.log('ProtectedRoute Debug:', {
        path: location.pathname,
        authType,
        isLoading,
        isUserAuthenticated,
        isAdminAuthenticated
    });

    const isAuthenticated = authType === 'admin' ? isAdminAuthenticated : isUserAuthenticated;

    if (isLoading) {
        return null; // Or a loader component
    }

    if (!isAuthenticated) {
        const targetPath = redirectPath === "/login" ? getLoginUrl(location) : redirectPath;
        return <Navigate to={targetPath} state={{ from: location.pathname + location.search + location.hash }} replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
