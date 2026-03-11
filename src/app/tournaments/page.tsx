"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Card } from "@/components/ui/Card";
import { NeonButton } from "@/components/ui/NeonButton";
import { Trophy, Clock, Users } from "lucide-react";

export default function TournamentsList() {
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTournaments();

    // Subscribe to realtime updates for new tournaments or status changes
    const channel = supabase
      .channel("public:tournaments")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tournaments" },
        (payload) => {
          console.log("Tournaments change received!", payload);
          fetchTournaments(); // Re-fetch all to ensure order, or update state optimistically
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchTournaments = async () => {
    try {
      const { data, error } = await supabase
        .from("tournaments")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }
      setTournaments(data || []);
    } catch (error) {
      console.error("Error fetching tournaments:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500 uppercase">
            Torneos Activos
          </h1>
          <p className="text-gray-400 mt-2">Explora los torneos competitivos y sigue los resultados en tiempo real.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neonBlue"></div>
        </div>
      ) : tournaments.length === 0 ? (
        <Card className="text-center py-20 border-dashed border-white/20">
          <Trophy className="mx-auto h-16 w-16 text-gray-600 mb-4" />
          <h3 className="text-xl font-bold text-gray-300">No hay torneos disponibles</h3>
          <p className="text-gray-500 mt-2">El administrador aún no ha creado ningún torneo.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tournaments.map((tournament) => (
            <Card key={tournament.id} glowColor="blue" className="flex flex-col h-full">
              <div className="flex justify-between items-start mb-4">
                <div className="h-16 w-16 bg-spaceBlue rounded-lg border border-white/10 flex items-center justify-center overflow-hidden">
                  {tournament.logo_url ? (
                    <img src={tournament.logo_url} alt={tournament.name} className="w-full h-full object-cover" />
                  ) : (
                    <Trophy className="text-neonBlue/50" size={32} />
                  )}
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                  tournament.status === 'Activo' ? 'bg-green-500/10 text-green-400 border-green-500/50' : 
                  tournament.status === 'Finalizado' ? 'bg-red-500/10 text-red-400 border-red-500/50' : 
                  'bg-yellow-500/10 text-yellow-400 border-yellow-500/50'
                }`}>
                  {tournament.status || 'Activo'}
                </span>
              </div>
              
              <h2 className="text-2xl font-bold mb-2 truncate">{tournament.name}</h2>
              <p className="text-sm text-gray-400 line-clamp-2 mb-6">{tournament.description || "Sin descripción"}</p>
              
              <div className="grid grid-cols-2 gap-4 mb-6 mt-auto">
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <Users size={16} className="text-neonPurple" />
                  <span>{tournament.num_teams} Equipos</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <Clock size={16} className="text-neonCyan" />
                  <span className="truncate">{tournament.format}</span>
                </div>
              </div>

              <Link href={`/tournaments/${tournament.id}`} className="w-full">
                <NeonButton variant="primary" className="w-full">
                  Ver Torneo
                </NeonButton>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
