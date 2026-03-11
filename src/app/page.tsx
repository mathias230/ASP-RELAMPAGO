import Link from "next/link";
import { Trophy, Users, Activity } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center gap-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
      
      {/* Hero Section */}
      <div className="space-y-8 max-w-4xl relative">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-neonBlue/10 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="space-y-4 relative z-10">
          <div className="inline-block px-4 py-1 rounded-full bg-neonBlue/10 border border-neonBlue text-neonBlue text-xs font-black uppercase tracking-[0.3em] mb-4">
            Official Tournament Portal
          </div>
          <h1 className="text-7xl md:text-9xl font-black italic tracking-tighter leading-none">
            <span className="text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">ASP</span> <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-neonBlue via-white to-neonCyan drop-shadow-[0_0_20px_rgba(0,240,255,0.5)]">
              AMERICA PRO CLUBS
            </span>
          </h1>
        </div>
        
        <p className="text-xl md:text-2xl text-gray-300 font-light max-w-2xl mx-auto leading-relaxed">
          La élite del Pro Clubs continental en un solo lugar. 
          Sigue la ruta a la gloria con estadísticas en vivo, resultados y el honor de ser el campeón.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-6 justify-center pt-8">
          <Link href="/tournaments" className="group relative px-10 py-5 bg-neonBlue/10 text-neonBlue font-black uppercase tracking-widest rounded-xl border-2 border-neonBlue hover:bg-neonBlue hover:text-black hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] transition-all duration-500 overflow-hidden">
            <span className="relative z-10">Explorar Torneos</span>
            <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
          </Link>
        </div>
      </div>

      {/* League Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full mt-20">
        <div className="glass p-8 rounded-3xl flex flex-col items-center gap-6 hover:border-neonPurple/50 transition-all hover:scale-105 duration-500">
          <div className="w-16 h-16 bg-neonPurple/10 rounded-2xl text-neonPurple flex items-center justify-center shadow-[0_0_20px_rgba(191,0,255,0.2)]">
            <Trophy size={36} />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black uppercase tracking-tight">Competición de Élite</h3>
            <p className="text-sm text-gray-400 text-center leading-relaxed">Solo los mejores clubes de América del Norte, Centro y Sur compitiendo por la supremacía.</p>
          </div>
        </div>
        
        <div className="glass p-8 rounded-3xl flex flex-col items-center gap-6 hover:border-neonBlue/50 transition-all hover:scale-105 duration-500 border-neonBlue/20 shadow-[0_0_30px_rgba(0,240,255,0.05)]">
          <div className="w-16 h-16 bg-neonBlue/10 rounded-2xl text-neonBlue flex items-center justify-center shadow-[0_0_20px_rgba(0,240,255,0.2)]">
            <Activity size={36} />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black uppercase tracking-tight">Acción en Vivo</h3>
            <p className="text-sm text-gray-400 text-center leading-relaxed">Marcadores instantáneos, tablas dinámicas y seguimientos de cada jornada en tiempo real.</p>
          </div>
        </div>

        <div className="glass p-8 rounded-3xl flex flex-col items-center gap-6 hover:border-white/30 transition-all hover:scale-105 duration-500">
          <div className="w-16 h-16 bg-white/5 rounded-2xl text-white flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.1)]">
            <Users size={36} />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black uppercase tracking-tight">Comunidad Unida</h3>
            <p className="text-sm text-gray-400 text-center leading-relaxed">El punto de encuentro oficial para capitanes, jugadores y fans del Pro Clubs en el continente.</p>
          </div>
        </div>
      </div>

    </div>
  );
}
