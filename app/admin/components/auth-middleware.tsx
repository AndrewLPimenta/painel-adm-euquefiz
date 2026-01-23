"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { Loading } from "../components/loading";

interface AuthMiddlewareProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export function AuthMiddleware({ 
  children, 
  requireAdmin = true 
}: AuthMiddlewareProps) {
  const { user, loading, isUserAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/");
        return;
      }
      
      if (requireAdmin && !isUserAdmin) {
        router.push("/");
        return;
      }
    }
  }, [user, loading, isUserAdmin, requireAdmin, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-950">
       <Loading message="Carregando..." />
      </div>
    );
  }

  if (!user || (requireAdmin && !isUserAdmin)) {
    return null;
  }

  return <>{children}</>;
}