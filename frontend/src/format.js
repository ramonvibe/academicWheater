export function numero(v, casas) {
  const n = Number(v);
  if (v === null || v === undefined || v === '' || !isFinite(n)) return '—';
  return n.toLocaleString('pt-BR', { maximumFractionDigits: casas });
}

export function formatarHorario(v) {
  if (!v) return '—';
  const d = new Date(v);
  if (isNaN(d.getTime())) return String(v);
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function texto(v) {
  return v === null || v === undefined || v === '' ? '—' : String(v);
}
