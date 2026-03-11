"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Trophy, Activity, Users, PlusCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import Link from "next/link";
import { NeonButton } from "@/components/ui/NeonButton";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ tournaments: 0, teams: 0, liveMatches: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [tournRes, teamRes, matchRes] = await Promise.all([
        supabase.from("tournaments").select("*", { count: "exact" }),
        supabase.from("teams").select("*", { count: "exact" }),
        supabase.from("matches").select("*", { count: "exact" }).eq("status", "En Vivo"),
      ]);

      setStats({
        tournaments: tournRes.count || 0,
        teams: teamRes.count || 0,
        liveMatches: matchRes.count || 0,
      });
    } catch (error) {
      console.error("Error fetching admin stats", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-black uppercase text-white">Panel de Control</h1>
          <p className="text-gray-400 mt-1">Gesti\u00f3n global de la plataforma</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-neonPurple"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card glowColor="purple" className="flex items-center p-6 gap-6">
            <div className="p-4 bg-neonPurple/10 rounded-xl text-neonPurple border border-neonPurple/20">
              <Trophy size={32} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Torneos</p>
              <h2 className="text-4xl font-black text-white">{stats.tournaments}</h2>
            </div>
          </Card>
          
          <Card glowColor="cyan" className="flex items-center p-6 gap-6">
            <div className="p-4 bg-neonCyan/10 rounded-xl text-neonCyan border border-neonCyan/20">
              <Users size={32} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Equipos Registrados</p>
              <h2 className="text-4xl font-black text-white">{stats.teams}</h2>
            </div>
          </Card>
          
          <Card glowColor="blue" className="flex items-center p-6 gap-6">
            <div className="p-4 bg-red-500/10 rounded-xl text-red-500 border border-red-500/20">
              <Activity size={32} className="animate-pulse" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Partidos LIVE</p>
              <h2 className="text-4xl font-black text-white">{stats.liveMatches}</h2>
            </div>
          </Card>
        </div>
      )}

      <div className="mt-12 bg-black/40 p-8 rounded-2xl border border-white/5 space-y-6">
         <h3 className="text-xl font-bold border-b border-white/10 pb-4">Acciones R\u00e1pidas</h3>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           <Link href="/admin/dashboard/tournaments">
             <div className="group flex items-center justify-between p-4 bg-white/5 hover:bg-neonPurple/10 hover:border-neonPurple/50 border border-white/10 rounded-xl transition-all cursor-pointer">
               <div className="flex items-center gap-4">
                 <PlusCircle className="text-neonPurple" size={24} />
                 <span className="font-bold">Crear Nuevo Torneo</span>
               </div>
               <span className="text-gray-500 group-hover:text-neonPurple">&rarr;</span>
             </div>
           </Link>
           <Link href="/admin/dashboard/teams">
             <div className="group flex items-center justify-between p-4 bg-white/5 hover:bg-neonCyan/10 hover:border-neonCyan/50 border border-white/10 rounded-xl transition-all cursor-pointer">
               <div className="flex items-center gap-4">
                 <Users className="text-neonCyan" size={24} />
                 <span className="font-bold">Gestionar Equipos</span>
               </div>
               <span className="text-gray-500 group-hover:text-neonCyan">&rarr;</span>
             </div>
           </Link>
         </div>
      </div>
    </div>
  );
}
