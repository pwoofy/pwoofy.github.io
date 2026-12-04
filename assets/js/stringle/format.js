const SUFFIXES = [
  { value: 1e63, symbol: 'Vg' },
  { value: 1e60, symbol: 'NoDe' },
  { value: 1e57, symbol: 'OcDe' },
  { value: 1e54, symbol: 'SpDe' },
  { value: 1e51, symbol: 'SxDe' },
  { value: 1e48, symbol: 'QiDe' },
  { value: 1e45, symbol: 'QaDe' },
  { value: 1e42, symbol: 'TDe' },
  { value: 1e39, symbol: 'DDe' },
  { value: 1e36, symbol: 'UDe' },
  { value: 1e33, symbol: 'De' },
  { value: 1e30, symbol: 'No' },
  { value: 1e27, symbol: 'Oc' },
  { value: 1e24, symbol: 'Sp' },
  { value: 1e21, symbol: 'Sx' },
  { value: 1e18, symbol: 'Qn' },
  { value: 1e15, symbol: 'Qd' },
  { value: 1e12, symbol: 'T' }
];

export function formatNum(n) {
  if (!Number.isFinite(n)) return '∞';
  const abs = Math.abs(n);
  if (abs < 1e12) return Math.floor(n).toLocaleString();
  if (abs >= 1e66) return n.toExponential(2).replace('+', '');
  for (const s of SUFFIXES) {
    if (abs >= s.value) {
      return `${(n / s.value).toFixed(2)}${s.symbol}`;
    }
  }
  return Math.floor(n).toLocaleString();
}
