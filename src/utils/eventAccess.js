import { supabase } from '../lib/supabase';

const SESSION_KEY = 'staffqr_event_session_v1';

export function parseInviteLink(rawInput) {
  const value = String(rawInput || '').trim();
  if (!value) return { eventId: '', pinFromUrl: '' };

  const uuidMatch = value.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);

  try {
    const normalized = value.startsWith('http')
      ? value
      : `https://invitaqr.local/${value.replace(/^\/+/, '')}`;
    const url = new URL(normalized);
    const eventId =
      url.searchParams.get('event') ||
      url.searchParams.get('eventId') ||
      url.searchParams.get('event_id') ||
      (uuidMatch ? uuidMatch[0] : '');
    const pinFromUrl = (url.searchParams.get('pin') || url.searchParams.get('code') || '').trim();
    return { eventId: String(eventId || '').trim(), pinFromUrl };
  } catch {
    return { eventId: uuidMatch ? uuidMatch[0] : '', pinFromUrl: '' };
  }
}

export async function enterEventWithLinkAndPin(rawLink, pinInput) {
  if (!supabase) {
    return { ok: false, error: 'Falta configurar Supabase en .env' };
  }

  const { eventId, pinFromUrl } = parseInviteLink(rawLink);
  const pin = String(pinInput || pinFromUrl || '').trim();

  if (!eventId) {
    return { ok: false, error: 'El enlace no contiene un ID de evento válido' };
  }
  if (!pin) {
    return { ok: false, error: 'Ingresa el PIN del evento' };
  }

  const { data: event, error } = await supabase
    .from('events')
    .select('*')
    .eq('id', eventId)
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message || 'No se pudo verificar el enlace' };
  }
  if (!event) {
    return { ok: false, error: 'Evento no encontrado' };
  }

  const expectedPin = String(event.staff_pin ?? event.pin ?? event.access_pin ?? '').trim();
  if (!expectedPin || expectedPin !== pin) {
    return { ok: false, error: 'PIN incorrecto para este evento' };
  }

  const session = {
    eventId: event.id,
    eventName: event.name || event.title || 'Evento',
    eventDate: event.date || event.event_date || '',
    verifiedAt: new Date().toISOString(),
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, session };
}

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
