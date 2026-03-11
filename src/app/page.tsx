import Link from "next/link";
import { Trophy, Users, Activity } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center gap-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
      
      {/* Hero Section */}
      <div className="space-y-6 max-w-3xl">
        <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter drop-shadow-[0_0_15px_rgba(0,240,255,0.5)]">
          DOMINA LA <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-neonBlue via-white to-neonCyan">COMPETENCIA</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-400 font-light max-w-2xl mx-auto">
          La plataforma definitiva para la gestión de torneos corporativos y de esports. 
          Vive la experiencia competitiva con actualizaciones en tiempo real y estadísticas detalladas.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
          <Link href="/tournaments" className="group relative px-8 py-4 bg-neonBlue/10 text-neonBlue font-bold rounded-lg border border-neonBlue hover:bg-neonBlue hover:text-black hover:shadow-neon transition-all duration-300">
            Ver Torneos Activos
            <span className="absolute inset-0 block rounded-lg blur-md bg-neonBlue opacity-0 group-hover:opacity-40 transition-opacity duration-300"></span>
          </Link>
        </div>
      </div>

      {/* Quick Stats / Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-12">
        <div className="glass p-6 rounded-2xl flex flex-col items-center gap-4 hover:border-neonPurple/50 transition-colors">
          <div className="p-4 bg-neonPurple/10 rounded-full text-neonPurple">
            <Trophy size={32} />
          </div>
          <h3 className="text-2xl font-bold">Torneos Profesionales</h3>
          <p className="text-sm text-gray-400 text-center">Formatos de eliminación directa, liguilla y grupos.</p>
        </div>
        
        <div className="glass p-6 rounded-2xl flex flex-col items-center gap-4 hover:border-neonBlue/50 transition-colors">
          <div className="p-4 bg-neonBlue/10 rounded-full text-neonBlue">
            <Activity size={32} />
          </div>
          <h3 className="text-2xl font-bold">Tiempo Real</h3>
          <p className="text-sm text-gray-400 text-center">Marcadores y tablas de posiciones actualizadas al instante.</p>
        </div>

        <div className="glass p-6 rounded-2xl flex flex-col items-center gap-4 hover:border-white/30 transition-colors">
          <div className="p-4 bg-white/5 rounded-full text-white">
            <Users size={32} />
          </div>
          <h3 className="text-2xl font-bold">Gestión de Equipos</h3>
          <p className="text-sm text-gray-400 text-center">Perfiles detallados de equipos y estadísticas de jugadores.</p>
        </div>
      </div>

    </div>
  );
}
