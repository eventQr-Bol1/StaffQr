import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function AddGuestForm({ eventId, onGuestAdded }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [tickets, setTickets] = useState(1);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !supabase) return;
    setSaving(true);
    setMsg('');

    const qrCode = crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const { data, error } = await supabase
      .from('guests')
      .insert({
        event_id: eventId,
        name: name.trim(),
        phone: phone.trim() || null,
        tickets: Number(tickets) || 1,
        qr_code: qrCode,
        checked_in: false,
      })
      .select('*')
      .single();

    setSaving(false);
    if (error) {
      setMsg(error.message || 'No se pudo añadir el invitado');
      return;
    }

    setName('');
    setPhone('');
    setTickets(1);
    setMsg(`Invitado añadido: ${data.name}`);
    onGuestAdded?.(data);
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-[#0e1226] border border-white/10 p-4 space-y-3">
      <div className="flex items-center gap-2 font-semibold text-sm text-[#c7d2fe]">
        <UserPlus className="w-4 h-4" />
        <span>Añadir invitado (solo este evento)</span>
      </div>

      <input
        type="text"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Nombre completo del invitado"
        className="w-full rounded-xl bg-[#070815] border border-white/15 px-3 py-2 text-sm"
      />

      <div className="grid grid-cols-2 gap-2">
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Teléfono (opcional)"
          className="rounded-xl bg-[#070815] border border-white/15 px-3 py-2 text-sm"
        />
        <input
          type="number"
          min={1}
          value={tickets}
          onChange={(e) => setTickets(e.target.value)}
          className="rounded-xl bg-[#070815] border border-white/15 px-3 py-2 text-sm"
        />
      </div>

      {msg && <p className="text-xs text-emerald-300">{msg}</p>}

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-xl bg-[#5a4df5] hover:bg-[#4b3ee0] disabled:opacity-50 py-2.5 text-sm font-semibold"
      >
        {saving ? 'Guardando...' : 'Guardar invitado'}
      </button>
    </form>
  );
}
