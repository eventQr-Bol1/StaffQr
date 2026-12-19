import { supabase } from '../lib/supabase';

export function extractGuestKey(rawValue) {
  const raw = String(rawValue || '').trim();
  if (!raw) return '';

  try {
    const parsed = JSON.parse(raw);
    return String(parsed.guestId || parsed.guest_id || parsed.id || parsed.qr_code || raw).trim();
  } catch {
    // No es JSON
  }

  try {
    const url = new URL(raw);
    const paramId =
      url.searchParams.get('guestId') || url.searchParams.get('id') || url.searchParams.get('qr');
    if (paramId) return paramId.trim();
  } catch {
    // Texto plano / UUID
  }

  return raw;
}

export async function validateAndCheckIn(rawValue, eventIdFilter = '') {
  if (!supabase) {
    return { status: 'error', message: 'Falta configurar Supabase en .env' };
  }

  const key = extractGuestKey(rawValue);
  if (!key) {
    return { status: 'invalid', message: 'Código QR vacío o ilegible' };
  }

  const { data: guest, error } = await supabase
    .from('guests')
    .select('*')
    .or(`id.eq.${key},qr_code.eq.${key}`)
    .maybeSingle();

  if (error) {
    return { status: 'error', message: error.message || 'Error consultando invitado' };
  }
  if (!guest) {
    return { status: 'not_found', key, message: 'Invitado no encontrado en este proyecto' };
  }
  if (eventIdFilter && guest.event_id && String(guest.event_id) !== String(eventIdFilter)) {
    return { status: 'wrong_event', guest, message: 'El QR pertenece a otro evento' };
  }
  if (guest.checked_in || guest.checked_in_at) {
    return {
      status: 'duplicate',
      guest,
      message: `Ya ingresó (${guest.checked_in_at || 'registrado'})`,
    };
  }

  const checkedInAt = new Date().toISOString();
  const { data: updated, error: updateError } = await supabase
    .from('guests')
    .update({ checked_in: true, checked_in_at: checkedInAt })
    .eq('id', guest.id)
    .select('*')
    .single();

  if (updateError) {
    return { status: 'error', guest, message: updateError.message || 'No se pudo marcar ingreso' };
  }

  return { status: 'ok', guest: updated, message: 'Ingreso aprobado' };
}
