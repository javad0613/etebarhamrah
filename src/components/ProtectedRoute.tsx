import { ReactNode, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: "admin" | "seller" | "customer";
  requireAuth?: boolean;
}

export const ProtectedRoute = ({ 
  children, 
  requiredRole,
  requireAuth = true 
}: ProtectedRouteProps) => {
  const navigate = useNavigate();
  const { user, loading, hasRole, isAuthenticated } = useAuth();

  useEffect(() => {
    // Wait for auth to finish loading
    if (loading) return;

    // Check if authentication is required
    if (requireAuth && !isAuthenticated) {
      toast.error("لطفاً ابتدا وارد شوید");
      navigate("/auth");
      return;
    }

    // Check if specific role is required
    if (requiredRole && !hasRole(requiredRole)) {
      toast.error("شما به این بخش دسترسی ندارید");
      navigate("/");
      return;
    }
  }, [loading, isAuthenticated, requiredRole, hasRole, navigate, requireAuth, user]);

  // Show loading while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">در حال بررسی دسترسی...</p>
        </div>
      </div>
    );
  }

  // If auth is required but user is not authenticated, don't render
  if (requireAuth && !isAuthenticated) {
    return null;
  }

  // If role is required but user doesn't have it, don't render
  if (requiredRole && !hasRole(requiredRole)) {
    return null;
  }

  return <>{children}</>;
};
