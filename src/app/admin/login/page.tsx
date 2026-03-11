"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { NeonButton } from "@/components/ui/NeonButton";
import { ShieldAlert } from "lucide-react";
import Link from "next/link";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Credenciales inválidas o error de conexión.");
      setLoading(false);
    } else {
      router.push("/admin/dashboard");
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center -mt-10 animate-in fade-in zoom-in-95 duration-500">
      
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <ShieldAlert className="mx-auto h-12 w-12 text-neonPurple mb-4" />
          <h1 className="text-3xl font-black italic tracking-tighter">ACCESO ADMINISTRADOR</h1>
          <p className="text-gray-400 mt-2">Área restringida para la gestión global de RELÁMPAGO ASP</p>
        </div>

        <Card glowColor="purple" className="p-8">
          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-500 text-sm font-medium text-center animate-in shake">
                {error}
              </div>
            )}
            
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-neonPurple focus:shadow-neonPurple transition-all"
                placeholder="admin@relampago.com"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Contraseña</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-neonPurple focus:shadow-neonPurple transition-all"
                placeholder="••••••••"
              />
            </div>

            <NeonButton variant="secondary" className="w-full py-3 text-lg" disabled={loading}>
              {loading ? "Verificando..." : "Ingresar al Panel"}
            </NeonButton>
          </form>
        </Card>
        
        <div className="text-center mt-6">
          <Link href="/" className="text-sm text-gray-500 hover:text-white transition-colors">
             &larr; Volver al sitio público
          </Link>
        </div>
      </div>
    </div>
  );
}
