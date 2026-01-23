"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Loading } from "./loading";
import { useAuth } from "@/context/auth-context"; // Use o contexto

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, isUserAdmin } = useAuth(); // Use o contexto

  useEffect(() => {
    // Se não está carregando, não está autenticado e não está na página de login
    if (!loading && !user && pathname !== "/") {
      router.push("/");
    }
    
    // Se não é admin e não está na página de login
    if (!loading && user && !isUserAdmin && pathname !== "/") {
      router.push("/");
    }
  }, [user, loading, isUserAdmin, pathname, router]);

  // Mostra loading enquanto verifica
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loading message="Carregando Dados..." />
      </div>
    );
  }

  // Se não autenticado ou não é admin, não renderiza conteúdo
  if (!user || !isUserAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loading message="Carregando Login..." />
        </div>
      </div>
    );
  }

  // Se autenticado e é admin, renderiza children
  return <>{children}</>;
}