import { Navigate, useLocation } from "react-router-dom";
import { ShieldX, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import type { ReactNode } from "react";

interface ProtectedRouteProps {
  children: ReactNode;
  requireAdmin?: boolean;
}

export default function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const location = useLocation();

  // While rehydrating session from localStorage, show a spinner
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-gray-400">
          <Loader2 className="w-8 h-8 animate-spin text-sky-400" />
          <p className="text-sm font-medium">Checking access…</p>
        </div>
      </div>
    );
  }

  // Not logged in → redirect to /login, preserve intended destination
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // Logged in but not admin on an admin-only route → access denied
  if (requireAdmin && !isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ShieldX className="w-8 h-8 text-red-400" />
          </div>
          <h1 className="text-xl font-extrabold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-400 text-sm leading-relaxed mb-6">
            This area is restricted to administrators only. If you believe this is an error, please contact support.
          </p>
          <a
            href="/"
            className="inline-flex items-center justify-center bg-sky-600 text-white text-sm font-semibold px-6 py-3 rounded-xl hover:bg-sky-700 transition-colors"
          >
            Back to home
          </a>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
