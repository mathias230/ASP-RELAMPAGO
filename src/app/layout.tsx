import type { Metadata } from 'next'
import './globals.css'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'RELÁMPAGO ASP | Torneos Esports',
  description: 'Plataforma profesional para gestión de torneos competitivos',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className="dark">
      <body className={`font-sans bg-spaceBlack text-white min-h-screen antialiased overflow-x-hidden`}>
        {/* Futurist background particles/glows */}
        <div className="fixed inset-0 z-[-1] pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-spaceBlue via-spaceBlack to-spaceBlack opacity-80" />
        <div className="fixed top-[-50%] left-[-50%] w-[200%] h-[200%] z-[-2] pointer-events-none opacity-20" style={{ backgroundImage: 'radial-gradient(circle, #00F0FF 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
        
        {/* Navigation Bar */}
        <nav className="glass sticky top-0 z-50 px-6 py-4 flex justify-between items-center border-b border-white/5">
          <div className="flex items-center gap-2">
            <Link href="/" className="text-2xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-neonBlue to-neonPurple hover:opacity-80 transition-opacity">
              RELÁMPAGO<span className="text-white">ASP</span>
            </Link>
          </div>
          <div className="flex gap-4 items-center">
            <Link href="/tournaments" className="text-sm font-medium hover:text-neonCyan transition-colors">Torneos</Link>
            <Link href="/admin/login" className="px-4 py-2 text-sm font-bold bg-white/5 hover:bg-white/10 border border-white/10 rounded-md transition-all hover:border-neonPurple hover:shadow-neonPurple">
              Admin Login
            </Link>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto p-6">
          {children}
        </main>
      </body>
    </html>
  )
}
