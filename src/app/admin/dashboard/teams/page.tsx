"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Card } from "@/components/ui/Card";
import { NeonButton } from "@/components/ui/NeonButton";
import { Users, Plus, Save, Trash2 } from "lucide-react";

export default function AdminTeams() {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [formData, setFormData] = useState({ name: "", logoUrl: "", tournamentId: "" });

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      const { data: teamsData, error: teamsError } = await supabase.from("teams").select("*").order("name", { ascending: true });
      if (teamsError) throw teamsError;
      
      const { data: tournData } = await supabase.from("tournaments").select("id, name");
      
      setTeams(teamsData || []);
      setTournaments(tournData || []);
    } catch (error) {
      console.error("Error", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // 1. Create Team
      const { data: newTeam, error } = await supabase
        .from("teams")
        .insert([{ name: formData.name, logo_url: formData.logoUrl }])
        .select()
        .single();
        
      if (error) throw error;
      
      // 2. If a tournament is selected, link them
      if (formData.tournamentId && newTeam) {
        await supabase.from("tournament_teams").insert([{
          tournament_id: formData.tournamentId,
          team_id: newTeam.id
        }]);
      }

      alert("Equipo registrado exitosamente!");
      setShowForm(false);
      setFormData({ name: "", logoUrl: "", tournamentId: "" });
      fetchTeams();
    } catch (error: any) {
      alert("Error: " + error.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("¿Eliminar equipo permanente?")) {
      await supabase.from("teams").delete().eq("id", id);
      fetchTeams();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center border-b border-white/10 pb-6">
        <h1 className="text-3xl font-black uppercase text-white flex items-center gap-3">
          <Users className="text-neonCyan" /> Gestión de Equipos
        </h1>
        {!showForm && (
          <NeonButton variant="primary" onClick={() => setShowForm(true)}>
            <Plus size={18} /> Registrar Equipo
          </NeonButton>
        )}
      </div>

      {showForm && (
        <Card glowColor="cyan" className="animate-in slide-in-from-top-4">
          <h2 className="text-xl font-bold mb-6 text-neonCyan">Registrar Nuevo Equipo</h2>
          <form onSubmit={handleCreate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-400 uppercase">Nombre</label>
                 <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-neonCyan" placeholder="Ej. Neon Foxes" />
               </div>
               <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-400 uppercase">Logo URL (Opcional)</label>
                 <input type="url" value={formData.logoUrl} onChange={e => setFormData({...formData, logoUrl: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-neonCyan" placeholder="https://..." />
               </div>
            </div>
             
             <div className="space-y-2 mt-4">
                 <label className="text-xs font-bold text-gray-400 uppercase">Añadir a Torneo (Opcional)</label>
                 <select value={formData.tournamentId} onChange={e => setFormData({...formData, tournamentId: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-neonCyan outline-none">
                   <option value="">-- No asignar aún --</option>
                   {tournaments.map(t => (
                     <option key={t.id} value={t.id}>{t.name}</option>
                   ))}
                 </select>
             </div>

            <div className="flex justify-end gap-4 mt-6">
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2 rounded-lg text-gray-400 hover:text-white transition-colors">Cancelar</button>
              <NeonButton type="submit" variant="primary">Guardar</NeonButton>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
         <div className="flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-neonCyan"></div></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {teams.map(t => (
            <div key={t.id} className="flex items-center justify-between p-4 glass rounded-lg border border-white/5 hover:border-white/20 transition-colors">
              <div className="flex items-center gap-4">
                {t.logo_url ? <img src={t.logo_url} className="w-10 h-10 rounded-full" alt="" /> : <Users size={24} className="text-gray-500"/>}
                <span className="font-bold">{t.name}</span>
              </div>
              <button onClick={() => handleDelete(t.id)} className="text-red-500 hover:text-red-400">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
