import { useState } from 'react';
import { LogOut, UserPlus, ScanLine } from 'lucide-react';
import LinkPinGate from './components/LinkPinGate';
import AddGuestForm from './components/AddGuestForm';
import QrScannerPanel from './components/QrScannerPanel';
import { clearEventSession, getSavedEventSession } from './utils/eventAccess';

export default function App() {
  const [session, setSession] = useState(() => getSavedEventSession());
  const [tab, setTab] = useState('scan');

  if (!session) {
    return <LinkPinGate onAuthenticated={setSession} />;
  }

  const handleLogout = () => {
    clearEventSession();
    setSession(null);
  };

  return (
    <div className="min-h-screen bg-[#070815] text-[#f3f4ff] p-4 max-w-lg mx-auto space-y-4">
      <header className="rounded-2xl bg-[#0e1226] border border-white/10 p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#818cf8]">Evento activo (bloqueado)</p>
          <h1 className="font-bold text-base">{session.eventName}</h1>
        </div>
        <button
          onClick={handleLogout}
          className="rounded-xl bg-white/5 hover:bg-white/10 px-3 py-2 text-xs flex items-center gap-1.5"
        >
          <LogOut className="w-4 h-4" /> Salir
        </button>
      </header>

      <nav className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setTab('scan')}
          className={`rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-2 ${
            tab === 'scan' ? 'bg-[#5a4df5]' : 'bg-[#0e1226] border border-white/10 text-[#9aa3c7]'
          }`}
        >
          <ScanLine className="w-4 h-4" /> Escanear QR
        </button>
        <button
          onClick={() => setTab('add')}
          className={`rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-2 ${
            tab === 'add' ? 'bg-[#5a4df5]' : 'bg-[#0e1226] border border-white/10 text-[#9aa3c7]'
          }`}
        >
          <UserPlus className="w-4 h-4" /> Añadir invitado
        </button>
      </nav>

      {tab === 'scan' ? (
        <QrScannerPanel eventId={session.eventId} />
      ) : (
        <AddGuestForm eventId={session.eventId} />
      )}
    </div>
  );
}
