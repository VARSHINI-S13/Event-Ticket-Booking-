import { Ticket, ShieldCheck, Database, Layers } from "lucide-react";

interface NavbarProps {
  currentView: 'user' | 'admin';
  setView: (view: 'user' | 'admin') => void;
  userEmail: string;
}

export default function Navbar({ currentView, setView, userEmail }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 bg-slate-900 border-b border-slate-800 text-white shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo/Icon Brand */}
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-tr from-indigo-500 to-rose-500 rounded-lg shadow-md shadow-indigo-500/10 flex items-center justify-center">
            <Ticket className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-rose-100 bg-clip-text text-transparent">
              IndiaTicket
            </h1>
            <p className="text-[9px] text-slate-400 font-mono tracking-widest uppercase">
              RESERVED SEATS &amp; SAFEPAY
            </p>
          </div>
        </div>

        {/* Dynamic View Selector */}
        <div className="flex items-center space-x-4">
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex space-x-1">
            <button
              id="view-user-btn"
              onClick={() => setView('user')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                currentView === 'user'
                  ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5" /> Book Tickets
              </span>
            </button>
            <button
              id="view-admin-btn"
              onClick={() => setView('admin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                currentView === 'admin'
                  ? 'bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Admin Hub
              </span>
            </button>
          </div>

          {/* User badge */}
          <div className="hidden sm:flex items-center space-x-2.5 pl-3 border-l border-slate-800 font-mono">
            <div className="text-right">
              <span className="block text-[8px] text-emerald-400 font-bold uppercase tracking-wider">
                ● UPI LIVE
              </span>
              <span className="block text-[10px] text-slate-400 truncate max-w-[130px]">
                {userEmail || 'sandbox.guest@india.in'}
              </span>
            </div>
            <div className="w-7 h-7 rounded-lg bg-indigo-950 border border-indigo-500/20 text-xs font-bold text-indigo-400 flex items-center justify-center">
              {userEmail ? userEmail.charAt(0).toUpperCase() : 'G'}
            </div>
          </div>
        </div>

      </div>
    </header>
  );
}
