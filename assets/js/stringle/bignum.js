// Lightweight BreakInfinity-style Decimal ({ m: mantissa [1, 10), e: integer exponent })
// Supports numbers up to ~1e1e15 without overflowing to Infinity.

const MAX_EXP = 1e15;

export class Decimal {
  constructor(value = 0, exp = null) {
    if (value instanceof Decimal) {
      this.m = value.m;
      this.e = value.e;
      return;
    }
    if (exp !== null) {
      this.m = value;
      this.e = exp;
      this._normalize();
      return;
    }
    if (value && typeof value === 'object' && typeof value.m === 'number' && typeof value.e === 'number') {
      this.m = value.m;
      this.e = value.e;
      this._normalize();
      return;
    }
    if (typeof value === 'string') {
      const s = value.trim();
      if (!s || s === 'NaN') {
        this.m = 0;
        this.e = 0;
        return;
      }
      if (s === 'Infinity' || s === '+Infinity') {
        this.m = 1;
        this.e = 308;
        return;
      }
      const parts = s.toLowerCase().split('e');
      if (parts.length === 2) {
        const m = parseFloat(parts[0]);
        const e = parseFloat(parts[1]);
        if (Number.isFinite(m) && Number.isFinite(e)) {
          this.m = m;
          this.e = Math.floor(e);
          this._normalize();
          return;
        }
      }
      const n = parseFloat(s);
      this._fromNumber(n);
      return;
    }
    this._fromNumber(typeof value === 'number' ? value : 0);
  }

  _fromNumber(n) {
    if (!Number.isFinite(n) || n === 0) {
      this.m = 0;
      this.e = 0;
      return;
    }
    const e = Math.floor(Math.log10(Math.abs(n)));
    this.m = n / Math.pow(10, e);
    this.e = e;
    this._normalize();
  }

  _normalize() {
    if (!Number.isFinite(this.m) || !Number.isFinite(this.e) || this.m === 0) {
      this.m = 0;
      this.e = 0;
      return this;
    }
    if (this.e > MAX_EXP) {
      this.m = this.m > 0 ? 1 : -1;
      this.e = MAX_EXP;
      return this;
    }
    if (this.e < -MAX_EXP) {
      this.m = 0;
      this.e = 0;
      return this;
    }
    const sign = this.m < 0 ? -1 : 1;
    let absM = Math.abs(this.m);
    if (absM >= 10 || absM < 1) {
      const shift = Math.floor(Math.log10(absM));
      absM /= Math.pow(10, shift);
      this.e += shift;
    }
    // Guard floating point drift like 9.999999999999998 -> 10
    if (absM >= 10) {
      absM /= 10;
      this.e += 1;
    }
    this.m = sign * absM;
    this.e = Math.trunc(this.e);
    return this;
  }

  static from(v) {
    return v instanceof Decimal ? v : new Decimal(v);
  }

  static pow10(exp) {
    if (!Number.isFinite(exp)) return new Decimal(0);
    const floorE = Math.floor(exp);
    const frac = exp - floorE;
    return new Decimal(Math.pow(10, frac), floorE);
  }

  static max(a, b) {
    const da = Decimal.from(a);
    const db = Decimal.from(b);
    return da.gte(db) ? da : db;
  }

  static min(a, b) {
    const da = Decimal.from(a);
    const db = Decimal.from(b);
    return da.lte(db) ? da : db;
  }

  clone() {
    return new Decimal(this.m, this.e);
  }

  isZero() {
    return this.m === 0;
  }

  abs() {
    return new Decimal(Math.abs(this.m), this.e);
  }

  neg() {
    return new Decimal(-this.m, this.e);
  }

  cmp(other) {
    const b = Decimal.from(other);
    if (this.m === 0 && b.m === 0) return 0;
    if (this.m === 0) return b.m > 0 ? -1 : 1;
    if (b.m === 0) return this.m > 0 ? 1 : -1;
    if (this.m > 0 && b.m < 0) return 1;
    if (this.m < 0 && b.m > 0) return -1;
    const sign = this.m > 0 ? 1 : -1;
    if (this.e !== b.e) return this.e > b.e ? sign : -sign;
    if (Math.abs(this.m - b.m) < 1e-12) return 0;
    return this.m > b.m ? 1 : -1;
  }

  eq(o) { return this.cmp(o) === 0; }
  gt(o) { return this.cmp(o) > 0; }
  gte(o) { return this.cmp(o) >= 0; }
  lt(o) { return this.cmp(o) < 0; }
  lte(o) { return this.cmp(o) <= 0; }

  add(other) {
    const b = Decimal.from(other);
    if (this.m === 0) return b.clone();
    if (b.m === 0) return this.clone();
    const diff = this.e - b.e;
    if (diff > 15) return this.clone();
    if (diff < -15) return b.clone();
    if (diff >= 0) {
      return new Decimal(this.m + b.m * Math.pow(10, -diff), this.e);
    }
    return new Decimal(b.m + this.m * Math.pow(10, diff), b.e);
  }

  sub(other) {
    return this.add(Decimal.from(other).neg());
  }

  mul(other) {
    const b = Decimal.from(other);
    if (this.m === 0 || b.m === 0) return new Decimal(0);
    return new Decimal(this.m * b.m, this.e + b.e);
  }

  div(other) {
    const b = Decimal.from(other);
    if (this.m === 0 || b.m === 0) return new Decimal(0);
    return new Decimal(this.m / b.m, this.e - b.e);
  }

  pow(exp) {
    const p = exp instanceof Decimal ? exp.toNumber() : exp;
    if (p === 0) return new Decimal(1);
    if (this.m <= 0) return new Decimal(0);
    const logVal = (Math.log10(this.m) + this.e) * p;
    return Decimal.pow10(logVal);
  }

  sqrt() {
    return this.pow(0.5);
  }

  log10() {
    if (this.m <= 0) return 0;
    return Math.log10(this.m) + this.e;
  }

  floor() {
    if (this.e >= 15) return this.clone();
    if (this.e < 0) return new Decimal(this.m >= 0 ? 0 : -1);
    return new Decimal(Math.floor(this.toNumber()));
  }

  ceil() {
    if (this.e >= 15) return this.clone();
    if (this.e < 0) return new Decimal(this.m > 0 ? 1 : 0);
    return new Decimal(Math.ceil(this.toNumber()));
  }

  round() {
    if (this.e >= 15) return this.clone();
    if (this.e < -1) return new Decimal(0);
    return new Decimal(Math.round(this.toNumber()));
  }

  toNumber() {
    if (this.m === 0) return 0;
    if (this.e > 307) return this.m > 0 ? 1e308 : -1e308;
    if (this.e < -307) return 0;
    return this.m * Math.pow(10, this.e);
  }

  valueOf() {
    return this.toNumber();
  }

  toString() {
    if (this.m === 0) return '0';
    if (this.e >= 0 && this.e < 15) return String(this.toNumber());
    return `${this.m.toFixed(4)}e${this.e}`;
  }

  toJSON() {
    if (this.m === 0) return 0;
    if (this.e >= 0 && this.e < 15) return this.toNumber();
    return `${this.m}e${this.e}`;
  }
}

export const D = (v, e = null) => (e !== null ? new Decimal(v, e) : Decimal.from(v));
