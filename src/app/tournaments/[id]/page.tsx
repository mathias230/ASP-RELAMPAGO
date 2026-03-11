"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Card } from "@/components/ui/Card";
import { Users, CalendarDays, BarChart3, Database, Trophy, Activity, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { NeonButton } from "@/components/ui/NeonButton";

type Tab = "inicio" | "equipos" | "partidos" | "tabla" | "eliminatorias";

export default function TournamentDetail() {
  const { id } = useParams();
  const [tournament, setTournament] = useState<any>(null);
  const [matches, setMatches] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("inicio");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchData();
      
      // Suscripción a cambios en tiempo real
      const channel = supabase
        .channel(`tournament_${id}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "matches", filter: `tournament_id=eq.${id}` },
          (payload) => {
            console.log("Realtime match update:", payload);
            fetchData(); // Refrescar partidos y datos
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [id]);

  const fetchData = async () => {
    try {
      const [tournRes, matchRes, teamRes] = await Promise.all([
        supabase.from("tournaments").select("*").eq("id", id).single(),
        supabase.from("matches").select("*, team_a:team_a_id(name, logo_url), team_b:team_b_id(name, logo_url)").eq("tournament_id", id).order('phase', { ascending: true }).order('matchday', { ascending: true }).order('match_index', { ascending: true }),
        supabase.from("tournament_teams").select("teams(*)").eq("tournament_id", id)
      ]);
      
      if (tournRes.data) setTournament(tournRes.data);
      if (matchRes.data) setMatches(matchRes.data);
      if (teamRes.data) setTeams(teamRes.data.map((t: any) => t.teams) || []);
    } catch (error) {
      console.error("Error loading tournament details:", error);
    } finally {
      setLoading(false);
    }
  };

  // Lógica de Tabla de Posiciones
  const standings = teams.map(team => {
    const teamMatches = matches.filter(m => 
      m.status === 'Finalizado' && 
      (m.team_a_id === team.id || m.team_b_id === team.id) &&
      !m.stage?.toLowerCase().includes('final') // Excluir eliminatorias de la tabla regular
    );

    let stats = {
      id: team.id,
      name: team.name,
      logo_url: team.logo_url,
      pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, gd: 0, pts: 0
    };

    teamMatches.forEach(m => {
      stats.pj++;
      const isTeamA = m.team_a_id === team.id;
      const scoreA = m.score_a || 0;
      const scoreB = m.score_b || 0;

      if (isTeamA) {
        stats.gf += scoreA;
        stats.gc += scoreB;
        if (scoreA > scoreB) { stats.pg++; stats.pts += 3; }
        else if (scoreA === scoreB) { stats.pe++; stats.pts += 1; }
        else { stats.pp++; }
      } else {
        stats.gf += scoreB;
        stats.gc += scoreA;
        if (scoreB > scoreA) { stats.pg++; stats.pts += 3; }
        else if (scoreB === scoreA) { stats.pe++; stats.pts += 1; }
        else { stats.pp++; }
      }
    });

    stats.gd = stats.gf - stats.gc;
    return stats;
  }).sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-40">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-neonBlue"></div>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold">Torneo no encontrado</h2>
        <Link href="/tournaments" className="mt-4 inline-block text-neonBlue">Volver a torneos</Link>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: "inicio", label: "Overview", icon: Activity },
    { id: "equipos", label: "Equipos", icon: Users },
    { id: "partidos", label: "Partidos", icon: CalendarDays },
    { id: "tabla", label: "Posiciones", icon: BarChart3 },
    { id: "eliminatorias", label: "Bracket", icon: Database },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <Link href="/tournaments" className="inline-flex items-center text-gray-400 hover:text-white transition-colors">
        <ArrowLeft size={16} className="mr-2" />
        Volver a torneos
      </Link>

      {/* Header del Torneo */}
      <div className="glass rounded-2xl p-8 relative overflow-hidden border border-white/10">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Trophy size={150} />
        </div>
        
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 relative z-10">
          <div className="w-24 h-24 bg-spaceBlack rounded-xl border border-white/20 flex items-center justify-center p-2 shadow-[0_0_30px_rgba(0,240,255,0.2)]">
            {tournament.logo_url ? (
              <img src={tournament.logo_url} alt="Logo" className="w-full h-full object-contain" />
            ) : (
              <Trophy size={40} className="text-neonBlue" />
            )}
          </div>
          <div className="text-center md:text-left">
            <h1 className="text-4xl font-black uppercase tracking-tight text-white mb-2">{tournament.name}</h1>
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-gray-300">
                {tournament.num_teams} Equipos
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-neonPurple/20 text-neonPurple border border-neonPurple/30">
                {tournament.format}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-neonBlue/20 text-neonBlue border border-neonBlue/30">
                En Tiempo Real
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navegación de Pestañas */}
      <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide border-b border-white/10">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-t-lg font-bold transition-all whitespace-nowrap ${
                isActive 
                  ? "bg-white/10 text-white border-b-2 border-neonBlue shadow-[inset_0_-2px_0_rgba(0,240,255,1)]" 
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon size={18} className={isActive ? "text-neonBlue" : ""} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Contenido de las pestañas */}
      <div className="mt-8">
        
        {/* PESTAÑA: INICIO */}
        {activeTab === "inicio" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-left-4">
            <div className="md:col-span-2 space-y-6">
              <Card>
                <h3 className="text-xl font-bold border-b border-white/10 pb-4 mb-4">Información del Torneo</h3>
                <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">
                  {tournament.description || "Sin descripción detallada por el momento."}
                </p>
              </Card>
            </div>
            <div className="space-y-6">
              <Card glowColor="purple">
                <h3 className="font-bold border-b border-white/10 pb-3 mb-4 flex items-center gap-2">
                  <Activity size={18} className="text-neonPurple" />
                  Próximos Partidos
                </h3>
                {matches.filter(m => m.status === 'Programado').slice(0,3).length > 0 ? (
                  <div className="space-y-3">
                     {matches.filter(m => m.status === 'Programado').slice(0,3).map(m => (
                       <div key={m.id} className="text-sm bg-black/40 p-3 rounded-lg border border-white/5">
                         <div className="flex justify-between text-gray-400 mb-1 scale-90 origin-left">
                           <span>{new Date(m.scheduled_time).toLocaleDateString()}</span>
                           <span>{m.stage || "Fase de Grupos"}</span>
                         </div>
                         <div className="flex justify-between items-center font-bold">
                           <span>{m.team_a?.name || "TBD"}</span>
                           <span className="text-gray-500 text-xs">VS</span>
                           <span>{m.team_b?.name || "TBD"}</span>
                         </div>
                       </div>
                     ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">No hay partidos programados</p>
                )}
              </Card>
            </div>
          </div>
        )}

        {/* PESTAÑA: PARTIDOS */}
        {activeTab === "partidos" && (
          <div className="space-y-12 animate-in slide-in-from-right-4">
            {matches.length === 0 ? (
               <Card className="text-center py-12"><p className="text-gray-400">Aún no hay partidos registrados.</p></Card>
            ) : (
              Object.entries(
                matches.reduce((acc: any, m) => {
                  const p = m.phase || 'Fase 1';
                  const d = m.matchday || 1;
                  if (!acc[p]) acc[p] = {};
                  if (!acc[p][d]) acc[p][d] = [];
                  acc[p][d].push(m);
                  return acc;
                }, {})
              ).sort().map(([phase, days]: [string, any]) => (
                <div key={phase} className="space-y-8 bg-white/5 p-6 rounded-3xl border border-white/5">
                  <h4 className="text-2xl font-black italic uppercase text-white bg-clip-text text-transparent bg-gradient-to-r from-neonBlue to-white inline-block">
                    {phase}
                  </h4>

                  <div className="space-y-8">
                    {Object.entries(days).sort(([a], [b]) => parseInt(a) - parseInt(b)).map(([day, dayMatches]: [string, any]) => (
                      <div key={day} className="space-y-4">
                        <div className="flex items-center gap-4">
                          <div className="h-px flex-1 bg-white/10" />
                          <span className="text-xs font-black uppercase tracking-[0.2em] text-neonCyan">Jornada {day}</span>
                          <div className="h-px flex-1 bg-white/10" />
                        </div>
                        <div className="space-y-4">
                          {dayMatches.map((match: any) => (
                            <Card key={match.id} className={`flex flex-col md:flex-row items-center justify-between gap-6 p-4 md:p-6 ${match.status === 'En Vivo' ? 'border-neonBlue shadow-[0_0_15px_rgba(0,240,255,0.1)]' : ''}`}>
                              <div className="flex flex-col items-center md:items-start w-full md:w-1/4">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{match.stage || "Fase Regular"}</span>
                                <span className={`px-2 py-1 rounded text-xs font-black uppercase ${
                                  match.status === 'En Vivo' ? 'bg-red-500/20 text-red-400 border border-red-500/50 animate-pulse' :
                                  match.status === 'Finalizado' ? 'bg-white/10 text-gray-400' :
                                  'bg-neonBlue/10 text-neonBlue border border-neonBlue/30'
                                }`}>
                                  {match.status === 'En Vivo' ? 'LIVE' : match.status}
                                </span>
                              </div>

                              <div className="flex items-center justify-center w-full md:w-2/4 gap-4">
                                <div className="text-lg font-bold w-1/3 text-right truncate" title={match.team_a?.name}>{match.team_a?.name || "Por definir"}</div>
                                
                                <div className="flex items-center justify-center bg-black/50 px-6 py-3 rounded-xl border border-white/5 min-w-[120px]">
                                  {match.status === 'Programado' ? (
                                    <span className="text-gray-500 font-mono text-sm">VS</span>
                                  ) : (
                                    <div className="flex items-center gap-3 text-2xl font-black font-mono">
                                      <span className={match.score_a > match.score_b ? "text-neonBlue" : "text-white"}>{match.score_a}</span>
                                      <span className="text-gray-600">-</span>
                                      <span className={match.score_b > match.score_a ? "text-neonBlue" : "text-white"}>{match.score_b}</span>
                                    </div>
                                  )}
                                </div>

                                <div className="text-lg font-bold w-1/3 text-left truncate" title={match.team_b?.name}>{match.team_b?.name || "Por definir"}</div>
                              </div>

                              <div className="w-full md:w-1/4 flex justify-center md:justify-end text-sm text-gray-500">
                                {match.scheduled_time && new Date(match.scheduled_time).toLocaleString('es-ES', { 
                                  month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                                })}
                              </div>
                            </Card>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* PESTAÑA: EQUIPOS */}
        {activeTab === "equipos" && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 animate-in zoom-in-95">
            {teams.length === 0 ? (
              <div className="col-span-full py-20 text-center text-gray-500">
                Aún no hay equipos asignados a este torneo.
              </div>
            ) : (
              teams.map((team) => (
                <div key={team.id} className="group relative flex flex-col items-center gap-4 p-6 glass rounded-2xl border border-white/5 hover:border-neonBlue/50 transition-all hover:shadow-[0_0_20px_rgba(0,240,255,0.15)]">
                  <div className="w-20 h-20 rounded-full bg-spaceBlack border border-white/10 flex items-center justify-center p-2 group-hover:border-neonBlue transition-colors">
                    {team.logo_url ? (
                      <img src={team.logo_url} alt={team.name} className="w-full h-full object-contain" />
                    ) : (
                      <Users size={32} className="text-gray-600 group-hover:text-neonBlue transition-colors" />
                    )}
                  </div>
                  <span className="font-bold text-sm text-center uppercase tracking-tight group-hover:text-neonBlue transition-colors">{team.name}</span>
                </div>
              ))
            )}
          </div>
        )}

        {/* PESTAÑA: TABLA DE POSICIONES */}
        {activeTab === "tabla" && (
          <div className="animate-in slide-in-from-bottom-4">
            <Card className="overflow-hidden border-none p-0 bg-transparent">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-white/5 border-b border-white/10">
                      <th className="px-4 py-4 text-left text-xs font-black uppercase text-gray-400">Pos</th>
                      <th className="px-4 py-4 text-left text-xs font-black uppercase text-gray-400">Equipo</th>
                      <th className="px-2 py-4 text-center text-xs font-black uppercase text-gray-400">PJ</th>
                      <th className="px-2 py-4 text-center text-xs font-black uppercase text-gray-400">PG</th>
                      <th className="px-2 py-4 text-center text-xs font-black uppercase text-gray-400">PE</th>
                      <th className="px-2 py-4 text-center text-xs font-black uppercase text-gray-400">PP</th>
                      <th className="px-2 py-4 text-center text-xs font-black uppercase text-gray-400">GF</th>
                      <th className="px-2 py-4 text-center text-xs font-black uppercase text-gray-400">GC</th>
                      <th className="px-2 py-4 text-center text-xs font-black uppercase text-gray-400">DG</th>
                      <th className="px-4 py-4 text-center text-xs font-black uppercase text-neonCyan">PTS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {standings.map((team, index) => (
                      <tr key={team.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                        <td className="px-4 py-4">
                          <span className={`w-6 h-6 flex items-center justify-center rounded text-xs font-bold ${
                            index === 0 ? "bg-neonCyan/20 text-neonCyan border border-neonCyan/30" : 
                            index < 3 ? "bg-white/10 text-white" : "text-gray-500"
                          }`}>
                            {index + 1}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-black/40 border border-white/10 flex items-center justify-center p-1">
                              {team.logo_url ? <img src={team.logo_url} className="w-full h-full object-contain" /> : <Users size={14} />}
                            </div>
                            <span className="font-bold text-sm uppercase tracking-tight group-hover:text-neonCyan transition-colors">{team.name}</span>
                          </div>
                        </td>
                        <td className="px-2 py-4 text-center text-sm font-bold text-gray-400">{team.pj}</td>
                        <td className="px-2 py-4 text-center text-sm font-bold text-green-400/80">{team.pg}</td>
                        <td className="px-2 py-4 text-center text-sm font-bold text-gray-500">{team.pe}</td>
                        <td className="px-2 py-4 text-center text-sm font-bold text-red-400/80">{team.pp}</td>
                        <td className="px-2 py-4 text-center text-sm font-bold text-gray-400">{team.gf}</td>
                        <td className="px-2 py-4 text-center text-sm font-bold text-gray-400">{team.gc}</td>
                        <td className="px-2 py-4 text-center text-sm font-bold text-gray-300">{team.gd > 0 ? `+${team.gd}` : team.gd}</td>
                        <td className="px-4 py-4 text-center text-lg font-black text-neonCyan">{team.pts}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* PESTAÑA: ELIMINATORIAS (BRACKET) */}
        {activeTab === "eliminatorias" && (
          <div className="animate-in zoom-in-95 space-y-12 pb-20 overflow-x-auto">
             {(() => {
               // Filtrar partidos que sean de eliminatorias (por fase o por nombre de etapa)
               const bracketMatches = matches.filter(m => 
                 m.phase === 'Eliminatorias' || 
                 ['final', 'semi', 'cuartos', 'octavos'].some(s => m.stage?.toLowerCase().includes(s))
               );

               if (bracketMatches.length === 0) {
                 return (
                   <Card className="text-center py-20 bg-transparent border-dashed border-white/10">
                     <Trophy className="mx-auto mb-4 text-gray-700" size={48} />
                     <p className="text-gray-500 font-bold uppercase tracking-widest italic">Las eliminatorias aún no han comenzado</p>
                   </Card>
                 );
               }

               const stages = ['Octavos', 'Cuartos', 'Semis', 'Gran Final'];
               const groupedBracket = stages.reduce((acc: any, s) => {
                 acc[s] = bracketMatches.filter(m => m.stage === s);
                 return acc;
               }, {});

               return (
                 <div className="flex gap-8 min-w-max p-4 h-full items-center">
                    {stages.filter(s => groupedBracket[s].length > 0).map((stage, idx) => (
                      <div key={stage} className="flex flex-col gap-8 w-64 h-full justify-around">
                        <div className="text-center mb-4">
                          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-neonCyan/50 border-b border-neonCyan/20 pb-1">{stage}</span>
                        </div>
                        {groupedBracket[stage].map((m: any) => (
                          <div key={m.id} className="relative">
                            <Card className={`p-4 bg-black/60 border-white/10 hover:border-neonCyan transition-all ${m.status === 'En Vivo' ? 'border-neonBlue shadow-[0_0_15px_rgba(0,240,255,0.1)]' : ''}`}>
                               <div className="space-y-3">
                                  <div className={`flex justify-between items-center ${m.score_a < m.score_b && m.status === 'Finalizado' ? 'opacity-40' : ''}`}>
                                     <span className="text-xs font-bold uppercase truncate max-w-[120px]">{m.team_a?.name || 'TBD'}</span>
                                     <span className="font-black text-neonCyan">{m.score_a}</span>
                                  </div>
                                  <div className="h-px bg-white/5" />
                                  <div className={`flex justify-between items-center ${m.score_b < m.score_a && m.status === 'Finalizado' ? 'opacity-40' : ''}`}>
                                     <span className="text-xs font-bold uppercase truncate max-w-[120px]">{m.team_b?.name || 'TBD'}</span>
                                     <span className="font-black text-neonCyan">{m.score_b}</span>
                                  </div>
                               </div>
                            </Card>
                          </div>
                        ))}
                      </div>
                    ))}
                 </div>
               );
             })()}
          </div>
        )}

      </div>
    </div>
  );
}
