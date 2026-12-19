import { Suspense, lazy, useState } from 'react';
import { LogOut, UserPlus, ScanLine } from 'lucide-react';
import { clearEventSession, getSavedEventSession } from './utils/eventAccess';

const LinkPinGate = lazy(() => import('./components/LinkPinGate'));
const AddGuestForm = lazy(() => import('./components/AddGuestForm'));
const QrScannerPanel = lazy(() => import('./components/QrScannerPanel'));

export default function App() {
  const [session, setSession] = useState(() => getSavedEventSession());
  const [tab, setTab] = useState('scan');

  const fallback = <div style={{ color: '#fff', padding: 16 }}>Cargando...</div>;

  if (!session) {
    return (
      <Suspense fallback={fallback}>
        <LinkPinGate onAuthenticated={setSession} />
      </Suspense>
    );
  }

  const handleLogout = () => {
    clearEventSession();
    setSession(null);
  };

  return (
    <div className="min-h-screen bg-[#070815] text-[#f3f4ff] p-4 max-w-lg mx-auto space-y-4">
      <header className="rounded-2xl bg-[#0e1226] border border-white/10 p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#818cf8]">Evento activo</p>
          <h1 className="font-bold text-base">{session.eventName}</h1>
        </div>
        <button
          onClick={handleLogout}
          className="rounded-xl bg-white/5 hover:bg-white/10 px-3 py-2 text-xs flex items-center gap-1.5"
        >
          <LogOut className="w-4 h-4" /> Salir
        </button>
      </header>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setTab('scan')}
          className={`rounded-xl py-2.5 text-sm flex items-center justify-center gap-2 ${
            tab === 'scan' ? 'bg-indigo-600 text-white' : 'bg-white/5 text-white/70'
          }`}
        >
          <ScanLine className="w-4 h-4" /> Escanear
        </button>
        <button
          onClick={() => setTab('add')}
          className={`rounded-xl py-2.5 text-sm flex items-center justify-center gap-2 ${
            tab === 'add' ? 'bg-indigo-600 text-white' : 'bg-white/5 text-white/70'
          }`}
        >
          <UserPlus className="w-4 h-4" /> Agregar
        </button>
      </div>

      <Suspense fallback={fallback}>
        {tab === 'scan' ? (
          <QrScannerPanel eventId={session.eventId} />
        ) : (
          <AddGuestForm eventId={session.eventId} onGuestAdded={() => setTab('scan')} />
        )}
      </Suspense>
    </div>
  );
}
