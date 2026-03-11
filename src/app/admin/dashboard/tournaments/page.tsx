"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Card } from "@/components/ui/Card";
import { NeonButton } from "@/components/ui/NeonButton";
import { Trophy, Plus, Save, Trash2, Edit, Settings } from "lucide-react";
import Link from "next/link";

export default function AdminTournaments() {
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // States for New/Edit Tournament form
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    format: "Fase de Grupos + Eliminatorias",
    numTeams: 16,
    description: "",
    logoUrl: "",
    status: "Activo",
    logoFile: null as File | null
  });

  useEffect(() => {
    fetchTournaments();
  }, []);

  const fetchTournaments = async () => {
    try {
      const { data, error } = await supabase
        .from("tournaments")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setTournaments(data || []);
    } catch (error) {
      console.error("Error fetching tournaments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      let finalLogoUrl = formData.logoUrl;

      // Handle File Upload
      if (formData.logoFile) {
        const file = formData.logoFile;
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `tournaments/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('logos')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('logos')
          .getPublicUrl(filePath);
        
        finalLogoUrl = publicUrl;
      }

      const tournamentData = {
        name: formData.name,
        format: formData.format,
        num_teams: formData.numTeams,
        description: formData.description,
        logo_url: finalLogoUrl,
        status: formData.status
      };

      if (editingId) {
        const { error } = await supabase
          .from("tournaments")
          .update(tournamentData)
          .eq("id", editingId);
        if (error) throw error;
        alert("Torneo actualizado exitosamente.");
      } else {
        const { error } = await supabase
          .from("tournaments")
          .insert([tournamentData]);
        if (error) throw error;
        alert("Torneo creado exitosamente.");
      }
      
      handleCloseForm();
      fetchTournaments();
    } catch (error: any) {
      alert("Error al guardar: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (t: any) => {
    setFormData({
      name: t.name,
      format: t.format,
      numTeams: t.num_teams,
      description: t.description || "",
      logoUrl: t.logo_url || "",
      status: t.status,
      logoFile: null
    });
    setEditingId(t.id);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ name: "", format: "Fase de Grupos + Eliminatorias", numTeams: 16, description: "", logoUrl: "", status: "Activo", logoFile: null });
  };

  const handleDelete = async (id: string) => {
    if (confirm("¿Estás seguro de eliminar este torneo? Esto borrará equipos y partidos asociados.")) {
      try {
        const { error } = await supabase.from("tournaments").delete().eq("id", id);
        if (error) throw error;
        fetchTournaments();
      } catch (error: any) {
        alert("Error al eliminar: " + error.message);
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-black uppercase text-white flex items-center gap-3">
            <Trophy className="text-neonBlue" /> Gestión de Torneos
          </h1>
        </div>
        {!showForm && (
          <NeonButton variant="primary" onClick={() => setShowForm(true)}>
            <Plus size={18} /> Nuevo Torneo
          </NeonButton>
        )}
      </div>

      {showForm && (
        <Card glowColor="blue" className="animate-in slide-in-from-top-4">
          <h2 className="text-xl font-bold mb-6 text-neonBlue">{editingId ? "Editar Torneo" : "Crear Nuevo Torneo"}</h2>
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-400 uppercase">Nombre del Torneo</label>
                 <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-neonBlue" placeholder="Ej. Copa Relámpago S1" />
               </div>
               
               <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-400 uppercase">Formato</label>
                 <select value={formData.format} onChange={e => setFormData({...formData, format: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-neonBlue appearance-none">
                   <option>Fase de Grupos + Eliminatorias</option>
                   <option>Eliminación Directa</option>
                   <option>Liguilla</option>
                   <option>Round Robin</option>
                 </select>
                  <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-400 uppercase">Estado</label>
                 <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-neonBlue appearance-none">
                   <option value="Activo">Activo</option>
                   <option value="Finalizado">Finalizado</option>
                   <option value="Próximo">Próximo</option>
                 </select>
               </div>
            </div>

               <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-400 uppercase">Número de Equipos</label>
                 <input type="number" min="2" required value={formData.numTeams} onChange={e => setFormData({...formData, numTeams: parseInt(e.target.value)})} className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-neonBlue" />
               </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Logo del Torneo</label>
                  <div className="flex items-center gap-4">
                    {formData.logoUrl && !formData.logoFile && (
                      <img src={formData.logoUrl} className="w-10 h-10 rounded border border-white/10 object-cover" alt="Current Logo"/>
                    )}
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={e => setFormData({...formData, logoFile: e.target.files?.[0] || null})} 
                      className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-xs text-gray-400 file:mr-4 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-neonBlue/10 file:text-neonBlue hover:file:bg-neonBlue/20" 
                    />
                  </div>
                </div>
               
               <div className="md:col-span-2 space-y-2">
                 <label className="text-xs font-bold text-gray-400 uppercase">Descripción</label>
                 <textarea rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-neonBlue" placeholder="Detalles del torneo..." />
               </div>
            </div>

            <div className="flex justify-end gap-4 mt-6">
              <button type="button" onClick={handleCloseForm} className="px-6 py-2 rounded-lg text-gray-400 hover:text-white transition-colors">
                Cancelar
              </button>
              <NeonButton type="submit" variant="primary">
                <Save size={18} /> {editingId ? "Actualizar Torneo" : "Guardar Torneo"}
              </NeonButton>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-neonBlue"></div></div>
      ) : (
        <div className="bg-black/40 rounded-2xl border border-white/5 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-xs text-gray-400 uppercase tracking-widest border-b border-white/10">
                <th className="p-4 font-bold">Torneo</th>
                <th className="p-4 font-bold">Formato</th>
                <th className="p-4 font-bold">Equipos</th>
                <th className="p-4 font-bold">Estado</th>
                <th className="p-4 font-bold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {tournaments.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500">No hay torneos creados.</td>
                </tr>
              )}
              {tournaments.map(t => (
                <tr key={t.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-bold text-white flex items-center gap-3">
                    {t.logo_url ? <img src={t.logo_url} className="w-8 h-8 rounded-md object-cover border border-white/10" alt=""/> : <Trophy size={20} className="text-neonBlue"/>}
                    {t.name}
                  </td>
                  <td className="p-4 text-sm text-gray-300">{t.format}</td>
                  <td className="p-4 text-sm font-mono text-gray-300">{t.num_teams}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 rounded text-xs bg-white/10 text-gray-300">{t.status}</span>
                  </td>
                  <td className="p-4 text-right flex justify-end gap-2">
                    <Link href={`/admin/dashboard/tournaments/${t.id}`} className="p-2 bg-neonPurple/10 text-neonPurple rounded-lg hover:bg-neonPurple hover:text-white transition-colors" title="Gestionar Contenido">
                      <Settings size={16} />
                    </Link>
                    <button onClick={() => handleEditClick(t)} className="p-2 bg-neonBlue/10 text-neonBlue rounded-lg hover:bg-neonBlue hover:text-black transition-colors" title="Editar Configuración">
                      <Edit size={16} />
                    </button>
                    <button onClick={() => handleDelete(t.id)} className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-colors" title="Eliminar">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
