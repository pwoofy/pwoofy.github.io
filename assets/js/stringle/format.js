import { D } from './bignum.js';

const SUFFIXES = [
  'T', 'qd', 'Qn', 'sx', 'Sp', 'O', 'N',
  'de', 'Ud', 'DD', 'tdD', 'qdD', 'QnD', 'sxD', 'SpD', 'OcD', 'NvD',
  'Vgn', 'UVg', 'DVg', 'TVg', 'qtV', 'QnV', 'SeV', 'SPG', 'OVG', 'NVG',
  'TGN', 'UTG', 'DTG', 'tsTG', 'qtTG', 'QnTG', 'ssTG', 'SpTG', 'OcTG', 'NoTG',
  'QdDR', 'uQDR', 'dQDR', 'tQDR', 'qdQDR', 'QnQDR', 'sxQDR', 'SpQDR', 'OQDDr', 'NQDDr',
  'qQGNT', 'uQGNT', 'dQGNT', 'tQGNT', 'qdQGNT', 'QnQGNT', 'sxQGNT', 'SpQGNT', 'OQQGNT', 'NQQGNT',
  'SXGNTL', 'USXGNTL', 'DSXGNTL', 'TSXGNTL', 'QTSXGNTL', 'QNSXGNTL', 'SXSXGNTL', 'SPSXGNTL', 'OSXGNTL', 'NVSXGNTL',
  'SPTGNTL', 'USPTGNTL', 'DSPTGNTL', 'TSPTGNTL', 'QTSPTGNTL', 'QNSPTGNTL', 'SXSPTGNTL', 'SPSPTGNTL', 'OSPTGNTL', 'NVSPTGNTL',
  'OTGNTL', 'UOTGNTL', 'DOTGNTL', 'TOTGNTL', 'QTOTGNTL', 'QNOTGNTL', 'SXOTGNTL', 'SPOTGNTL', 'OTOTGNTL', 'NVOTGNTL',
  'NONGNTL', 'UNONGNTL', 'DNONGNTL', 'TNONGNTL', 'QTNONGNTL', 'QNNONGNTL', 'SXNONGNTL', 'SPNONGNTL', 'OTNONGNTL', 'NONONGNTL',
  'CENT', 'UNCENT'
];

export function formatNum(n) {
  if (n === null || n === undefined) return '0';
  if (typeof n === 'number' && !Number.isFinite(n)) return '∞';
  const d = D(n);
  if (d.isZero()) return '0';
  const sign = d.m < 0 ? '-' : '';
  const abs = d.abs();
  if (abs.e < 12) {
    return `${sign}${Math.floor(abs.toNumber()).toLocaleString()}`;
  }
  const tier = Math.floor(abs.e / 3) - 4;
  if (abs.e >= 150 || tier >= SUFFIXES.length) {
    return `${sign}${abs.m.toFixed(2)}e${abs.e}`;
  }
  const rem = abs.e - (tier + 4) * 3;
  const scaled = abs.m * Math.pow(10, rem);
  return `${sign}${scaled.toFixed(2)}${SUFFIXES[tier]}`;
}

export function formatMult(n) {
  const d = D(n);
  if (d.e >= 12) return formatNum(d);
  return d.toNumber().toFixed(2);
}
