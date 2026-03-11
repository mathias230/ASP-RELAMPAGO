"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { Trophy, Users, Activity, LogOut, Settings } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push("/admin/login");
    } else {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neonPurple"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-[80vh] gap-8 animate-in fade-in duration-500">
      
      {/* Sidebar Admin */}
      <aside className="w-full md:w-64 flex-shrink-0 space-y-4">
        <div className="glass rounded-xl p-6 border border-white/5 border-l-4 border-l-neonPurple shadow-neonPurple/20">
          <h2 className="text-xl font-black italic tracking-tighter mb-6 text-transparent bg-clip-text bg-gradient-to-r from-neonPurple to-white">
            ADMIN PANEL
          </h2>
          
          <nav className="space-y-2">
            <Link href="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium hover:bg-white/5 hover:text-neonPurple transition-all">
              <Activity size={18} /> Resumen
            </Link>
            <Link href="/admin/dashboard/tournaments" className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium hover:bg-white/5 hover:text-neonBlue transition-all">
              <Trophy size={18} /> Torneos
            </Link>
            {/* Global management removed per user request */}
            <button 
              onClick={handleLogout}
              className="w-full mt-8 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-bold text-red-400 bg-red-500/10 hover:bg-red-500 hover:text-white transition-all"
            >
              <LogOut size={16} /> Cerrar Sesión
            </button>
          </nav>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 w-full">
        <div className="glass rounded-2xl border border-white/5 min-h-full p-6 md:p-8">
          {children}
        </div>
      </div>

    </div>
  );
}
