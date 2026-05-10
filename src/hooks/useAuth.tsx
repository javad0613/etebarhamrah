import { useEffect, useState } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState<string[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadFromSession = (session: Session | null) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        setLoading(true);
        // Defer role fetch to avoid heavy work in auth callback
        setTimeout(() => {
          fetchUserRoles(session.user!.id).finally(() => setLoading(false));
        }, 0);
      } else {
        setRoles([]);
        setLoading(false);
      }
    };

    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        loadFromSession(session);
      }
    );

    // Then check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      loadFromSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserRoles = async (userId: string) => {
    try {
      console.log('Fetching roles for user:', userId);
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId);
      
      console.log('Roles query result:', { data, error });
      
      if (error) {
        console.error("Error fetching roles:", error);
        return;
      }
      
      if (data) {
        const rolesList = data.map(r => r.role);
        console.log('Setting roles:', rolesList);
        setRoles(rolesList);
      }
    } catch (error) {
      console.error("Error fetching roles:", error);
    }
  };

  useEffect(() => {
    console.log('useAuth - Current state:', { 
      user: user?.id, 
      roles, 
      isAdmin: roles.includes('admin'),
      loading 
    });
  }, [user, roles, loading]);

  const signOut = async () => {
    // Log admin logout if user is admin
    if (user && roles.includes('admin')) {
      try {
        const { logAdminActivity } = await import('@/lib/adminActivityLogger');
        await logAdminActivity(user.id, 'logout', {
          logout_method: 'manual',
        });
      } catch (error) {
        console.error('Failed to log logout:', error);
      }
    }
    
    await supabase.auth.signOut();
    setRoles([]);
    navigate("/");
  };

  const hasRole = (role: string) => {
    const result = roles.includes(role);
    console.log(`hasRole('${role}'):`, result, 'Available roles:', roles);
    return result;
  };

  return {
    user,
    session,
    loading,
    signOut,
    isAuthenticated: !!user,
    roles,
    hasRole,
    isAdmin: hasRole('admin'),
    isSeller: hasRole('seller'),
  };
};
