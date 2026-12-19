import { useState } from 'react';
import { Link2, KeyRound, ShieldCheck } from 'lucide-react';
import { enterEventWithLinkAndPin, parseInviteLink } from '../utils/eventAccess';

export default function LinkPinGate({ onAuthenticated }) {
  const [link, setLink] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLinkChange = (val) => {
    setLink(val);
    const { pinFromUrl } = parseInviteLink(val);
    if (pinFromUrl && !pin) setPin(pinFromUrl);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await enterEventWithLinkAndPin(link, pin);
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onAuthenticated(res.session);
  };

  return (
    <div className="min-h-screen bg-[#070815] text-[#f3f4ff] flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl bg-[#0e1226] border border-white/10 p-6 space-y-4"
      >
        <div className="flex items-center gap-2 text-[#818cf8] text-sm font-semibold">
          <ShieldCheck className="w-5 h-5" />
          <span>Acceso Staff QR</span>
        </div>
        <h1 className="text-xl font-bold">Entrar al evento</h1>
        <p className="text-sm text-[#9aa3c7]">
          Pega el enlace generado en InvitaQr y escribe el PIN. No podrás crear ni modificar eventos.
        </p>

        <label className="block space-y-1 text-sm">
          <span className="text-[#cbd5e1] flex items-center gap-1.5">
            <Link2 className="w-4 h-4" /> Enlace de InvitaQr
          </span>
          <input
            type="text"
            required
            value={link}
            onChange={(e) => handleLinkChange(e.target.value)}
            placeholder="https://.../staff?event=...&pin=..."
            className="w-full rounded-xl bg-[#070815] border border-white/15 px-3 py-2.5 text-sm outline-none focus:border-[#5a4df5]"
          />
        </label>

        <label className="block space-y-1 text-sm">
          <span className="text-[#cbd5e1] flex items-center gap-1.5">
            <KeyRound className="w-4 h-4" /> PIN de acceso
          </span>
          <input
            type="password"
            inputMode="numeric"
            required
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Ej. 4829"
            className="w-full rounded-xl bg-[#070815] border border-white/15 px-3 py-2.5 text-sm outline-none focus:border-[#5a4df5]"
          />
        </label>

        {error && (
          <div className="rounded-xl bg-red-500/15 border border-red-500/40 px-3 py-2 text-sm text-red-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#5a4df5] hover:bg-[#4b3ee0] disabled:opacity-50 py-2.5 font-semibold text-sm"
        >
          {loading ? 'Verificando...' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}
