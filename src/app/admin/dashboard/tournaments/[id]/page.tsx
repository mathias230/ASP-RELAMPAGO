"use client";

import { useEffect, useState, use } from "react";
import { supabase } from "@/lib/supabase";
import { Card } from "@/components/ui/Card";
import { NeonButton } from "@/components/ui/NeonButton";
import { 
  Trophy, 
  Users, 
  Activity, 
  Settings, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  Calendar,
  Save,
  ArrowLeft
} from "lucide-react";
import Link from "next/link";

export default function TournamentManager({ params }: { params: { id: string } }) {
  const id = params.id;
  const [tournament, setTournament] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'teams' | 'matches' | 'settings'>('teams');

  // Data States
  const [tournamentTeams, setTournamentTeams] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);

  // Form States
  const [showAddTeam, setShowAddTeam] = useState(false);
  const [showAddMatch, setShowAddMatch] = useState(false);
  const [editingMatch, setEditingMatch] = useState<any>(null);

  useEffect(() => {
    fetchTournamentData();
  }, [id]);

  const fetchTournamentData = async () => {
    setLoading(true);
    try {
      const { data: tData } = await supabase.from("tournaments").select("*").eq("id", id).single();
      setTournament(tData);

      // Fetch Teams assigned to this tournament
      const { data: ttData } = await supabase
        .from("tournament_teams")
        .select("team_id, teams(*)")
        .eq("tournament_id", id);
      setTournamentTeams(ttData?.map(item => item.teams) || []);

      // Fetch Matches
      const { data: matchesData } = await supabase
        .from("matches")
        .select("*, team_a:team_a_id(name), team_b:team_b_id(name)")
        .eq("tournament_id", id)
        .order("phase", { ascending: true })
        .order("matchday", { ascending: true })
        .order("match_index", { ascending: true });
      setMatches(matchesData || []);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // TEAM ACTIONS
  const handleCreateTeam = async (e: any) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = formData.get('name') as string;
    const logoFile = (e.target.logo as HTMLInputElement).files?.[0];

    if (!name) return;

    try {
      setLoading(true);
      let logoUrl = "";

      if (logoFile) {
        const fileExt = logoFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `teams/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('logos')
          .upload(filePath, logoFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('logos')
          .getPublicUrl(filePath);
        
        logoUrl = publicUrl;
      }

      // 1. Create team
      const { data: newTeam, error: teamError } = await supabase
        .from("teams")
        .insert([{ name, logo_url: logoUrl }])
        .select()
        .single();

      if (teamError) throw teamError;

      // 2. Link to tournament
      if (newTeam) {
        await supabase.from("tournament_teams").insert({
          tournament_id: id,
          team_id: newTeam.id
        });
      }

      setShowAddTeam(false);
      fetchTournamentData();
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveTeam = async (teamId: string) => {
    if (confirm("¿Quitar este equipo del torneo?")) {
      await supabase.from("tournament_teams").delete().eq("tournament_id", id).eq("team_id", teamId);
      fetchTournamentData();
    }
  };

  // MATCH ACTIONS
  const handleCreateMatch = async (e: any) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const match = {
      tournament_id: id,
      team_a_id: formData.get('teamA'),
      team_b_id: formData.get('teamB'),
      stage: formData.get('stage'),
      phase: formData.get('phase') || 'Fase 1',
      matchday: parseInt(formData.get('matchday') as string) || 1,
      scheduled_time: formData.get('date') || null,
      status: 'Programado'
    };

    if (match.team_a_id === match.team_b_id) return alert("Selecciona equipos diferentes.");
    
    await supabase.from("matches").insert([match]);
    fetchTournamentData();
  };

  const handleDeleteMatch = async (matchId: string) => {
    if (confirm("¿Estás seguro de eliminar este partido?")) {
      const { error } = await supabase.from("matches").delete().eq("id", matchId);
      if (error) alert("Error al eliminar el partido: " + error.message);
      fetchTournamentData();
    }
  };

  const handleUpdateMatch = async (e: any) => {
    e.preventDefault();
    await supabase.from("matches").update({
      score_a: editingMatch.score_a,
      score_b: editingMatch.score_b,
      status: editingMatch.status,
      stage: editingMatch.stage,
      matchday: editingMatch.matchday,
      phase: editingMatch.phase
    }).eq("id", editingMatch.id);
    setEditingMatch(null);
    fetchTournamentData();
  };

  // GENERATOR LOGIC (Round Robin)
  const generateFixture = async (mode: 'single' | 'double') => {
    if (tournamentTeams.length < 2) return alert("Necesitas al menos 2 equipos.");
    if (matches.length > 0 && !confirm("Esto borrará los partidos actuales. ¿Continuar?")) return;

    try {
      setLoading(true);
      // Delete existing matches first
      await supabase.from("matches").delete().eq("tournament_id", id);

      const teams = [...tournamentTeams];
      if (teams.length % 2 !== 0) {
        teams.push({ id: null, name: 'BYE' });
      }

      const numTeams = teams.length;
      const rounds = numTeams - 1;
      const matchesPerRound = numTeams / 2;
      const newMatches: any[] = [];

      for (let round = 0; round < rounds; round++) {
        for (let matchIdx = 0; matchIdx < matchesPerRound; matchIdx++) {
          const home = (round + matchIdx) % (numTeams - 1);
          let away = (numTeams - 1 - matchIdx + round) % (numTeams - 1);

          if (matchIdx === 0) away = numTeams - 1;

          const teamA = teams[home];
          const teamB = teams[away];

          if (teamA.id && teamB.id) {
            // Ida
            newMatches.push({
              tournament_id: id,
              team_a_id: teamA.id,
              team_b_id: teamB.id,
              matchday: round + 1,
              match_index: matchIdx,
              status: 'Programado',
              stage: 'Fase Regular',
              phase: 'Fase 1'
            });

            // Vuelta
            if (mode === 'double') {
              newMatches.push({
                tournament_id: id,
                team_a_id: teamB.id,
                team_b_id: teamA.id,
                matchday: round + rounds + 1,
                match_index: matchIdx,
                status: 'Programado',
                stage: 'Fase Regular (Vuelta)',
                phase: 'Fase 2'
              });
            }
          }
        }
      }

      const { error } = await supabase.from("matches").insert(newMatches);
      if (error) throw error;
      
      alert(`Fixture generado: ${newMatches.length} partidos creados.`);
      fetchTournamentData();
    } catch (err: any) {
      alert("Error al generar: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Grouping matches by Phase then Jornada
  const matchesByPhase = matches.reduce((acc: any, m) => {
    const p = m.phase || 'Fase 1';
    const d = m.matchday || 1;
    if (!acc[p]) acc[p] = {};
    if (!acc[p][d]) acc[p][d] = [];
    acc[p][d].push(m);
    return acc;
  }, {});

  // Standings Calculation for Seeding
  const standings = tournamentTeams.map(team => {
    const teamMatches = matches.filter(m => 
      m.status === 'Finalizado' && 
      (m.team_a_id === team.id || m.team_b_id === team.id) &&
      !m.stage?.toLowerCase().includes('final')
    );

    let stats = { id: team.id, name: team.name, pts: 0, gd: 0, gf: 0 };
    teamMatches.forEach(m => {
      const isTeamA = m.team_a_id === team.id;
      const sA = m.score_a || 0;
      const sB = m.score_b || 0;
      if (isTeamA) {
        stats.gf += sA;
        if (sA > sB) stats.pts += 3; else if (sA === sB) stats.pts += 1;
        stats.gd += (sA - sB);
      } else {
        stats.gf += sB;
        if (sB > sA) stats.pts += 3; else if (sB === sA) stats.pts += 1;
        stats.gd += (sB - sA);
      }
    });
    return stats;
  }).sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);

  const promoteWinners = async (sourceStage: string, targetStage: string) => {
    const sourceMatches = matches.filter(m => m.stage === sourceStage && m.status === 'Finalizado');
    if (sourceMatches.length === 0) return alert(`No hay partidos finalizados en ${sourceStage}.`);

    const winners = sourceMatches.map(m => {
      if (m.score_a > m.score_b) return tournamentTeams.find(t => t.id === m.team_a_id);
      if (m.score_b > m.score_a) return tournamentTeams.find(t => t.id === m.team_b_id);
      return null;
    }).filter(w => w !== null);

    if (winners.length < 2) return alert("No hay suficientes ganadores para la siguiente ronda.");

    try {
      setLoading(true);
      const newMatches: any[] = [];
      for (let i = 0; i < winners.length / 2; i++) {
        newMatches.push({
          tournament_id: id,
          team_a_id: (winners[i*2] as any).id,
          team_b_id: (winners[i*2 + 1] as any).id,
          stage: targetStage,
          phase: 'Eliminatorias',
          matchday: 1,
          match_index: i,
          status: 'Programado',
          score_a: 0,
          score_b: 0
        });
      }
      const { error } = await supabase.from("matches").insert(newMatches);
      if (error) throw error;
      alert(`¡Ganadores de ${sourceStage} promovidos a ${targetStage}!`);
      fetchTournamentData();
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const generateBracket = async (type: 'auto' | 'manual', size: number) => {
    if (type === 'auto' && standings.length < size) return alert(`No hay suficientes equipos (${standings.length}/${size})`);
    
    const confirmMsg = type === 'auto' 
      ? `Se generarán ${size/2} partidos de eliminatorias usando los mejores ${size} equipos de la tabla. ¿Continuar?`
      : "Se abrirá el modo manual para crear las llaves.";
    
    if (!confirm(confirmMsg)) return;

    try {
      setLoading(true);
      let stageName = '';
      if (size === 16) stageName = 'Octavos';
      else if (size === 8) stageName = 'Cuartos';
      else if (size === 4) stageName = 'Semis';
      else if (size === 2) stageName = 'Gran Final';
      else stageName = `Ronda de ${size}`;

      const newMatches: any[] = [];
      if (type === 'auto') {
        const topTeams = standings.slice(0, size);
        for (let i = 0; i < size / 2; i++) {
          newMatches.push({
            tournament_id: id,
            team_a_id: topTeams[i].id,
            team_b_id: topTeams[size - 1 - i].id,
            stage: stageName,
            phase: 'Eliminatorias',
            matchday: 1,
            match_index: i,
            status: 'Programado',
            score_a: 0,
            score_b: 0
          });
        }
        const { error } = await supabase.from("matches").insert(newMatches);
        if (error) throw error;
        alert(`${stageName} generados con éxito.`);
      } else {
        setShowAddMatch(true);
      }
      fetchTournamentData();
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-10 text-center animate-pulse">Cargando centro de mando...</div>;
  if (!tournament) return <div className="p-10 text-center">Torneo no encontrado.</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/5 p-6 rounded-2xl border border-white/10 glass">
        <div className="flex items-center gap-4">
          <Link href="/admin/dashboard/tournaments" className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] bg-neonBlue/20 text-neonBlue border border-neonBlue/30 font-bold uppercase tracking-wider">{tournament.status}</span>
              <span className="text-gray-400 text-xs font-mono">ID: {tournament.id.slice(0,8)}</span>
            </div>
            <h1 className="text-3xl font-black text-white uppercase italic tracking-tighter">{tournament.name}</h1>
          </div>
        </div>
        <div className="flex gap-2">
           <NeonButton variant="secondary" onClick={() => setActiveTab('settings')}>Configuración</NeonButton>
        </div>
      </div>

      {/* TABS */}
      <div className="flex border-b border-white/5 gap-8">
        {[
          { id: 'teams', label: 'Equipos Participantes', icon: Users },
          { id: 'matches', label: 'Gestión de Partidos', icon: Activity },
          { id: 'settings', label: 'Ajustes', icon: Settings }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 pb-4 text-sm font-bold uppercase tracking-widest transition-all relative ${activeTab === tab.id ? 'text-neonCyan' : 'text-gray-500 hover:text-white'}`}
          >
            <tab.icon size={16} />
            {tab.label}
            {activeTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-neonCyan shadow-[0_0_10px_#00FFFF]" />}
          </button>
        ))}
      </div>

      {/* CONTENT: TEAMS */}
      {activeTab === 'teams' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold flex items-center gap-2"><Users size={20}/> Escuadras en el Torneo ({tournamentTeams.length})</h3>
            <NeonButton variant="primary" onClick={() => setShowAddTeam(true)}>+ Asignar Equipo</NeonButton>
          </div>

          {showAddTeam && (
            <Card glowColor="cyan" className="p-6 bg-black/80">
              <h4 className="font-bold mb-4 text-neonCyan">Inscribir Nuevo Equipo en este Torneo:</h4>
              <form onSubmit={handleCreateTeam} className="flex flex-col md:flex-row gap-4 items-end">
                <div className="flex-1 space-y-1">
                   <label className="text-[10px] text-gray-500 uppercase font-bold">Nombre del Equipo</label>
                   <input name="name" required placeholder="Ej. Los Halcones" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 outline-none focus:border-neonCyan" />
                </div>
                 <div className="flex-1 space-y-1">
                    <label className="text-[10px] text-gray-500 uppercase font-bold">Logo del Equipo</label>
                    <input 
                      type="file" 
                      name="logo"
                      accept="image/*" 
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-xs text-gray-400 file:mr-4 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-neonCyan/10 file:text-neonCyan hover:file:bg-neonCyan/20 outline-none" 
                    />
                 </div>
                <div className="flex gap-2">
                   <NeonButton type="submit" variant="primary">Guardar e Inscribir</NeonButton>
                   <button type="button" onClick={() => setShowAddTeam(false)} className="px-4 py-2 text-gray-500 hover:text-white font-bold">Cancelar</button>
                </div>
              </form>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {tournamentTeams.length === 0 && <div className="col-span-full py-10 text-center text-gray-600 bg-white/5 rounded-xl border border-dashed border-white/10">No hay equipos asignados.</div>}
            {tournamentTeams.map(team => (
              <div key={team.id} className="p-4 glass rounded-xl border border-white/5 flex flex-col items-center gap-3 relative group overflow-hidden">
                <div className="absolute inset-0 bg-neonCyan/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                {team.logo_url ? <img src={team.logo_url} className="w-16 h-16 rounded-full object-cover border-2 border-white/10" alt=""/> : <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center"><Users size={32}/></div>}
                <span className="font-black uppercase text-sm tracking-tight">{team.name}</span>
                <button onClick={() => handleRemoveTeam(team.id)} className="mt-2 text-[10px] text-red-500 font-bold uppercase hover:underline z-10">Quitar</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENT: MATCHES */}
      {activeTab === 'matches' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
             <h3 className="text-xl font-bold flex items-center gap-2"><Activity size={20}/> Calendario de Partidos</h3>
             <div className="flex flex-wrap gap-2">
                <div className="bg-white/5 border border-white/10 p-1 rounded-lg flex gap-1">
                   <button onClick={() => generateFixture('single')} className="px-3 py-1 text-[10px] font-black uppercase hover:bg-white/10 rounded transition-colors text-neonCyan">Liga Ida</button>
                   <button onClick={() => generateFixture('double')} className="px-3 py-1 text-[10px] font-black uppercase hover:bg-white/10 rounded transition-colors text-neonPurple">Liga Ida/Vuelta</button>
                </div>
                <div className="bg-white/5 border border-white/10 p-1 rounded-lg flex gap-1">
                   <button onClick={() => generateBracket('auto', 8)} className="px-3 py-1 text-[10px] font-black uppercase hover:bg-white/10 rounded transition-colors text-yellow-500">Auto Cuartos (8)</button>
                   <button onClick={() => generateBracket('auto', 4)} className="px-3 py-1 text-[10px] font-black uppercase hover:bg-white/10 rounded transition-colors text-yellow-500">Auto Semis (4)</button>
                </div>
                <div className="bg-white/5 border border-white/10 p-1 rounded-lg flex gap-1">
                   <button onClick={() => promoteWinners('Cuartos', 'Semis')} className="px-3 py-1 text-[10px] font-black uppercase hover:bg-white/10 rounded transition-colors text-green-500">Subir a Semis</button>
                   <button onClick={() => promoteWinners('Semis', 'Gran Final')} className="px-3 py-1 text-[10px] font-black uppercase hover:bg-white/10 rounded transition-colors text-green-500">Subir a Final</button>
                </div>
                <NeonButton variant="primary" onClick={() => setShowAddMatch(true)}>+ Partido Manual</NeonButton>
             </div>
          </div>

          {showAddMatch && (
            <Card glowColor="blue" className="p-6">
              <form onSubmit={handleCreateMatch} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Local</label>
                  <select name="teamA" required className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-sm">
                    <option value="">Selecciona...</option>
                    {tournamentTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Visitante</label>
                  <select name="teamB" required className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-sm">
                    <option value="">Selecciona...</option>
                    {tournamentTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Fase</label>
                  <input name="phase" placeholder="Fase 1" className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Jornada</label>
                  <input type="number" name="matchday" defaultValue="1" className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Etiqueta</label>
                  <input name="stage" placeholder="Fase Regular" className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-400">Fecha</label>
                  <input type="datetime-local" name="date" className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-sm" />
                </div>
                <div className="lg:col-span-6 flex justify-end gap-2">
                   <button type="button" onClick={() => setShowAddMatch(false)} className="text-gray-500">Cancelar</button>
                   <NeonButton type="submit" variant="primary">Guardar Match</NeonButton>
                </div>
              </form>
            </Card>
          )}

          <div className="space-y-12">
             {Object.keys(matchesByPhase).sort().map(phase => (
               <div key={phase} className="space-y-6 bg-white/5 p-6 rounded-3xl border border-white/5">
                 <h4 className="text-2xl font-black italic uppercase text-white bg-clip-text text-transparent bg-gradient-to-r from-neonPurple to-white inline-block">
                   {phase}
                 </h4>
                 
                 <div className="space-y-8">
                   {Object.keys(matchesByPhase[phase]).sort((a,b) => parseInt(a)-parseInt(b)).map(day => (
                     <div key={day} className="space-y-4">
                        <div className="flex items-center gap-4">
                           <div className="h-px flex-1 bg-white/10" />
                           <span className="text-xs font-black uppercase tracking-[0.2em] text-neonCyan">Jornada {day}</span>
                           <div className="h-px flex-1 bg-white/10" />
                        </div>
                        <div className="space-y-3">
                          {matchesByPhase[phase][day].map((m: any) => (
                            <div key={m.id} className="flex flex-col md:flex-row items-center justify-between p-4 glass rounded-xl border border-white/5 hover:border-white/10 gap-4 transition-all">
                                <div className="flex gap-4 items-center md:w-1/4">
                                  <div className={`w-3 h-3 rounded-full ${m.status === 'En Vivo' ? 'bg-red-500 animate-pulse' : m.status === 'Finalizado' ? 'bg-gray-600' : 'bg-neonBlue'}`} />
                                  <div>
                                    <div className="font-bold text-sm text-white">{m.stage}</div>
                                    <div className="text-[10px] text-gray-500">{m.scheduled_time ? new Date(m.scheduled_time).toLocaleString() : 'Pendiente'}</div>
                                  </div>
                                </div>
                                <div className="flex flex-1 justify-center items-center gap-6">
                                  <span className="font-black text-right w-1/3 truncate text-sm uppercase">{m.team_a?.name}</span>
                                  <div className="bg-black/40 px-4 py-1.5 rounded border border-white/10 font-black text-xl flex gap-3 min-w-[100px] justify-center">
                                      <span className={m.score_a > m.score_b && m.status === 'Finalizado' ? 'text-neonCyan' : ''}>{m.score_a}</span>
                                      <span className="text-gray-700">-</span>
                                      <span className={m.score_b > m.score_a && m.status === 'Finalizado' ? 'text-neonCyan' : ''}>{m.score_b}</span>
                                  </div>
                                  <span className="font-black text-left w-1/3 truncate text-sm uppercase">{m.team_b?.name}</span>
                                </div>
                                <div className="md:w-1/4 flex justify-end gap-2">
                                  <button onClick={() => setEditingMatch({...m})} className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-xs font-bold transition-all">Editar</button>
                                  <button onClick={() => handleDeleteMatch(m.id)} title="Eliminar Partido" className="p-2 bg-red-500/10 text-red-500 rounded border border-red-500/20 hover:bg-red-500 hover:text-white transition-all">
                                      <Trash2 size={14} />
                                  </button>
                                </div>
                            </div>
                          ))}
                        </div>
                     </div>
                   ))}
                 </div>
               </div>
             ))}
             {matches.length === 0 && <div className="py-20 text-center text-gray-500 border border-white/5 bg-white/5 rounded-2xl border-dashed italic">Sin partidos en el calendario</div>}
          </div>
        </div>
      )}

      {/* QUICK SETTINGS */}
      {activeTab === 'settings' && (
        <Card glowColor="purple">
           <div className="space-y-4">
              <h3 className="text-xl font-bold flex items-center gap-2"><Settings size={20}/> Ajustes del Torneo</h3>
              <p className="text-gray-400 text-sm">Aquí puedes cambiar el nombre, formato y estado del torneo.</p>
              <Link href="/admin/dashboard/tournaments" className="inline-block px-6 py-2 bg-neonBlue/10 border border-neonBlue/20 text-neonBlue rounded-lg font-bold">
                 Ir a Panel General de Torneos
              </Link>
           </div>
        </Card>
      )}

      {/* EDIT MODAL */}
      {editingMatch && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[100] flex items-center justify-center p-4">
           <Card className="w-full max-w-lg p-8" glowColor="cyan">
              <h2 className="text-2xl font-black italic uppercase mb-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-neonBlue to-white">Actualizar Partido</h2>
              <form onSubmit={handleUpdateMatch} className="space-y-6">
                 <div className="flex justify-between items-center bg-white/5 p-6 rounded-2xl border border-white/5">
                    <div className="text-center w-1/3 flex flex-col gap-2">
                       <span className="text-xs text-gray-500 font-bold uppercase">{editingMatch.team_a?.name}</span>
                       <input type="number" value={editingMatch.score_a} onChange={e => setEditingMatch({...editingMatch, score_a: parseInt(e.target.value)})} className="w-full text-center bg-black border border-white/10 rounded-lg text-4xl font-black py-4 outline-none focus:border-neonCyan" />
                    </div>
                    <span className="text-4xl font-black text-gray-700 italic">VS</span>
                    <div className="text-center w-1/3 flex flex-col gap-2">
                       <span className="text-xs text-gray-500 font-bold uppercase">{editingMatch.team_b?.name}</span>
                       <input type="number" value={editingMatch.score_b} onChange={e => setEditingMatch({...editingMatch, score_b: parseInt(e.target.value)})} className="w-full text-center bg-black border border-white/10 rounded-lg text-4xl font-black py-4 outline-none focus:border-neonCyan" />
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                       <label className="text-[10px] font-bold text-gray-400 uppercase">Estado</label>
                       <select value={editingMatch.status} onChange={e => setEditingMatch({...editingMatch, status: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm font-bold appearance-none">
                          <option value="Programado">Programado</option>
                          <option value="En Vivo">En Vivo (Live)</option>
                          <option value="Finalizado">Finalizado</option>
                       </select>
                    </div>
                    <div className="space-y-1">
                       <label className="text-[10px] font-bold text-gray-400 uppercase">Fase</label>
                       <input value={editingMatch.phase} onChange={e => setEditingMatch({...editingMatch, phase: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm font-bold" />
                    </div>
                    <div className="space-y-1">
                       <label className="text-[10px] font-bold text-gray-400 uppercase">Jornada</label>
                       <input type="number" value={editingMatch.matchday} onChange={e => setEditingMatch({...editingMatch, matchday: parseInt(e.target.value)})} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm font-bold" />
                    </div>
                    <div className="space-y-1">
                       <label className="text-[10px] font-bold text-gray-400 uppercase">Etiqueta</label>
                       <input value={editingMatch.stage} onChange={e => setEditingMatch({...editingMatch, stage: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm font-bold" />
                    </div>
                 </div>

                 <div className="flex gap-4">
                    <button type="button" onClick={() => setEditingMatch(null)} className="flex-1 py-3 text-gray-500 font-bold hover:text-white transition-colors">Cerrar</button>
                    <NeonButton type="submit" variant="primary" className="flex-2 py-3 w-full">Guardar Marcador</NeonButton>
                 </div>
              </form>
           </Card>
        </div>
      )}
    </div>
  );
}
