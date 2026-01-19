"use client";

import { Layout, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";
import { authAPI } from "@/lib/api"; // Importe da API
import { useAuth } from "@/context/auth-context"; // Importe do contexto

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth(); // Use o contexto

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

// LoginPage.tsx - ADICIONE LOGS
async function handleSubmit(e: React.FormEvent) {
  e.preventDefault();
  setLoading(true);
  setError(null);

  try {
    console.log("🟡 Tentando login...");
    
    // Use a função login do contexto
    await login(formData.email, formData.password, rememberMe);
    
    console.log("🟢 Login bem-sucedido no contexto");
    
    // O redirecionamento é feito dentro do contexto
    // Não precisa fazer window.location aqui

  } catch (err: any) {
    console.error("🔴 Erro no login:", err);
    setError(err.message || "Erro ao fazer login");
  } finally {
    setLoading(false);
  }
}

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1 pb-4">
          <CardTitle className="flex items-center justify-center gap-2 text-2xl">
            <Layout className="h-6 w-6" />
            Entrar no Sistema
          </CardTitle>
          <p className="text-center text-sm text-muted-foreground">
            Entre com suas credenciais para acessar o sistema
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">

            {error && (
              <div className="rounded-md bg-red-100 p-2 text-sm text-red-600">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="seu@email.com"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Senha
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                checked={rememberMe}
                onCheckedChange={(v) => setRememberMe(v === true)}
              />
              <Label htmlFor="remember">Lembrar-me</Label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={cn(buttonVariants(), "w-full")}
            >
              {loading ? "Entrando..." : "Entrar"}
            </button>

          </form>
        </CardContent>
      </Card>
    </div>
  );
}