"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Card } from "@/components/ui/Card";
import { NeonButton } from "@/components/ui/NeonButton";
import { Activity, Edit, PlayCircle, Save, Calendar, Trophy } from "lucide-react";

export default function AdminMatches() {
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Selection
  const [selectedTournament, setSelectedTournament] = useState<string>("");

  // Editor Modal
  const [editingMatch, setEditingMatch] = useState<any>(null);
  
  // New Match Form
  const [showNew, setShowNew] = useState(false);
  const [newMatch, setNewMatch] = useState({
    teamA: "",
    teamB: "",
    stage: "Fase de Grupos",
    date: ""
  });

  useEffect(() => {
    fetchBaseData();
  }, []);

  useEffect(() => {
    if (selectedTournament) fetchMatches(selectedTournament);
  }, [selectedTournament]);

  const fetchBaseData = async () => {
    try {
      const [tournRes, teamsRes] = await Promise.all([
        supabase.from("tournaments").select("id, name"),
        supabase.from("teams").select("id, name")
      ]);
      setTournaments(tournRes.data || []);
      setTeams(teamsRes.data || []);
      if (tournRes.data && tournRes.data.length > 0) {
        setSelectedTournament(tournRes.data[0].id);
      }
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMatches = async (tId: string) => {
    const { data } = await supabase
      .from("matches")
      .select("*, team_a:team_a_id(name), team_b:team_b_id(name)")
      .eq("tournament_id", tId)
      .order("scheduled_time", { ascending: true });
    setMatches(data || []);
  };

  const handleCreateMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMatch.teamA === newMatch.teamB) {
      alert("Un equipo no puede jugar contra sí mismo.");
      return;
    }
    await supabase.from("matches").insert([{
      tournament_id: selectedTournament,
      team_a_id: newMatch.teamA,
      team_b_id: newMatch.teamB,
      stage: newMatch.stage,
      scheduled_time: newMatch.date || null
    }]);
    setShowNew(false);
    fetchMatches(selectedTournament);
  };

  const handleUpdateMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMatch) return;
    
    await supabase.from("matches").update({
      score_a: editingMatch.score_a,
      score_b: editingMatch.score_b,
      status: editingMatch.status
    }).eq("id", editingMatch.id);
    
    setEditingMatch(null);
    fetchMatches(selectedTournament);
  };

  const getStatusColor = (status: string) => {
    if (status === 'En Vivo') return 'text-red-500 bg-red-500/10 border-red-500/30 font-bold animate-pulse';
    if (status === 'Finalizado') return 'text-gray-400 bg-white/5 border-white/10';
    return 'text-neonBlue bg-neonBlue/10 border-neonBlue/30';
  };

  if (loading) return <div className="p-10 text-center text-gray-500">Cargando...</div>;

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-black uppercase text-white flex items-center gap-3">
            <Activity className="text-red-500" /> Marcadores y Partidos
          </h1>
          <p className="text-gray-400 mt-1">Sube los resultados en tiempo real.</p>
        </div>
        
        <div className="flex gap-4 items-center">
          <select 
            value={selectedTournament} 
            onChange={e => setSelectedTournament(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-neonPurple appearance-none outline-none"
          >
            {tournaments.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <NeonButton variant="primary" onClick={() => setShowNew(true)}>Registrar Partido</NeonButton>
        </div>
      </div>

      {showNew && (
        <Card glowColor="blue" className="mb-8">
          <h2 className="text-xl font-bold mb-4 text-neonBlue">Nuevo Partido</h2>
          <form onSubmit={handleCreateMatch} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="space-y-1">
              <label className="text-xs text-gray-400">Equipo Local</label>
              <select required value={newMatch.teamA} onChange={e => setNewMatch({...newMatch, teamA: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-neonBlue">
                <option value="">Selecciona...</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-gray-400">Equipo Visitante</label>
              <select required value={newMatch.teamB} onChange={e => setNewMatch({...newMatch, teamB: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-neonBlue">
                <option value="">Selecciona...</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-gray-400">Fase</label>
              <input type="text" value={newMatch.stage} onChange={e => setNewMatch({...newMatch, stage: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-neonBlue" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-gray-400">Fecha/Hora</label>
              <input type="datetime-local" value={newMatch.date} onChange={e => setNewMatch({...newMatch, date: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-neonBlue invert dark:invert-0" />
            </div>
            <div className="md:col-span-4 flex justify-end gap-2 mt-2">
              <button type="button" onClick={() => setShowNew(false)} className="px-4 py-2 text-sm text-gray-400">Cancelar</button>
              <NeonButton type="submit" variant="primary" className="py-2 text-sm">Guardar</NeonButton>
            </div>
          </form>
        </Card>
      )}

      {/* MATCHES LIST */}
      <div className="space-y-3">
        {matches.length === 0 && <div className="p-8 text-center text-gray-500 bg-white/5 rounded-xl border border-white/5">No hay partidos en este torneo.</div>}
        
        {matches.map(m => (
          <div key={m.id} className="flex flex-col md:flex-row items-center justify-between p-4 glass rounded-xl border border-white/5 hover:border-white/20 transition-all gap-4">
            
            <div className="flex md:w-1/4 flex-col text-sm">
              <span className="font-bold text-gray-300">{m.stage || "Fase de Grupos"}</span>
              <span className="text-gray-500 text-xs flex items-center gap-1">
                <Calendar size={12}/> 
                {m.scheduled_time ? new Date(m.scheduled_time).toLocaleString('es-ES', {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'}) : "TBD"}
              </span>
            </div>

            <div className="flex items-center justify-center md:w-2/4 gap-4 w-full">
              <div className="w-1/3 text-right font-bold truncate">{m.team_a?.name || "???"}</div>
              
              <div className="flex items-center justify-center bg-black/60 px-4 py-2 rounded border border-white/10 w-24">
                <span className="text-xl font-black">{m.score_a}</span>
                <span className="mx-2 text-gray-600">-</span>
                <span className="text-xl font-black">{m.score_b}</span>
              </div>
              
              <div className="w-1/3 text-left font-bold truncate">{m.team_b?.name || "???"}</div>
            </div>

            <div className="flex items-center justify-end flex-wrap gap-3 md:w-1/4 w-full">
              <span className={`px-2 py-1 text-[10px] uppercase tracking-widest rounded border ${getStatusColor(m.status)}`}>
                {m.status}
              </span>
              <button onClick={() => setEditingMatch(m)} className="p-2 bg-white/5 hover:bg-white/20 rounded-md transition-colors text-white" title="Actualizar Marcador">
                <Edit size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* EDIT MODAL OVERLAY */}
      {editingMatch && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <Card glowColor="purple" className="w-full max-w-lg p-8">
            <h2 className="text-2xl font-black uppercase text-center mb-6">Actualizar Marcador</h2>
            <form onSubmit={handleUpdateMatch}>
              
              <div className="flex items-center justify-center gap-6 mb-8 mt-4">
                <div className="text-center w-1/3">
                  <div className="text-sm font-bold text-gray-400 mb-2 truncate">{editingMatch.team_a?.name}</div>
                  <input type="number" min="0" required value={editingMatch.score_a} onChange={e => setEditingMatch({...editingMatch, score_a: parseInt(e.target.value)})} className="w-20 text-center text-4xl font-black bg-black border border-white/20 rounded-xl p-2 outline-none focus:border-neonPurple"/>
                </div>
                <div className="text-2xl text-gray-600 font-bold">-</div>
                <div className="text-center w-1/3">
                  <div className="text-sm font-bold text-gray-400 mb-2 truncate">{editingMatch.team_b?.name}</div>
                  <input type="number" min="0" required value={editingMatch.score_b} onChange={e => setEditingMatch({...editingMatch, score_b: parseInt(e.target.value)})} className="w-20 text-center text-4xl font-black bg-black border border-white/20 rounded-xl p-2 outline-none focus:border-neonPurple"/>
                </div>
              </div>

              <div className="space-y-2 mb-8">
                 <label className="text-xs font-bold text-gray-400 uppercase">Estado del Partido</label>
                 <select required value={editingMatch.status} onChange={e => setEditingMatch({...editingMatch, status: e.target.value})} className="w-full bg-black border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-neonPurple outline-none">
                   <option value="Programado">Programado</option>
                   <option value="En Vivo">En Vivo (LIVE)</option>
                   <option value="Finalizado">Finalizado</option>
                 </select>
              </div>

              <div className="flex gap-4">
                <button type="button" onClick={() => setEditingMatch(null)} className="flex-1 py-3 bg-white/5 hover:bg-white/10 rounded-lg font-bold transition-colors">Cancelar</button>
                <NeonButton type="submit" variant="secondary" className="flex-1 py-3 text-lg">Guardar</NeonButton>
              </div>
            </form>
          </Card>
        </div>
      )}

    </div>
  );
}
