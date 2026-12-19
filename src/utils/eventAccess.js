import { supabase } from '../lib/supabase';

const SESSION_KEY = 'staff_qr_event_session';

export function getSavedEventSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearEventSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function parseInviteLink(input = '') {
  const raw = String(input || '').trim();
  if (!raw) return null;

  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    // mantener texto original
  }

  try {
    const url = new URL(decoded.startsWith('http') ? decoded : `https://localhost/${decoded.replace(/^\//, '')}`);
    const params = url.searchParams;

    const directId =
      params.get('event') ||
      params.get('eventId') ||
      params.get('event_id') ||
      params.get('id');
    if (directId) return directId.trim();

    const staffLinkParam = params.get('staffLink');
    if (staffLinkParam) {
      let inner = staffLinkParam;
      try {
        inner = decodeURIComponent(staffLinkParam);
      } catch {
        // continuar con el valor tal cual
      }
      const uuidMatch = inner.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
      if (uuidMatch) return uuidMatch[0];
      return inner.trim();
    }
  } catch {
    // no es URL completa
  }

  const uuidMatch = decoded.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  if (uuidMatch) return uuidMatch[0];

  return decoded;
}

export async function enterEventWithLinkAndPin(inviteLink, pin) {
  if (!supabase) {
    return { ok: false, error: 'Falta configurar Supabase en .env' };
  }

  const eventId = parseInviteLink(inviteLink);
  const cleanPin = String(pin || '').trim();

  if (!eventId) {
    return { ok: false, error: 'Pega un enlace válido de InvitaQr' };
  }
  if (!cleanPin) {
    return { ok: false, error: 'Escribe el PIN de acceso' };
  }

  const { data: event, error } = await supabase
    .from('events')
    .select('*')
    .eq('id', eventId)
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message || 'Error al consultar el evento' };
  }
  if (!event) {
    return { ok: false, error: 'Evento no encontrado' };
  }

  const validPin = String(
    event.staff_pin ?? event.pin ?? event.access_pin ?? ''
  ).trim();

  if (!validPin || validPin !== cleanPin) {
    return { ok: false, error: 'PIN incorrecto para este evento' };
  }

  const session = {
    eventId: event.id,
    eventName: event.name || event.title || 'Evento',
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, session };
}
