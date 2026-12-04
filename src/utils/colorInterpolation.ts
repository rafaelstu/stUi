export type RGBColor = [red: number, green: number, blue: number];

/** "00"–"ff" pré-computado: evita `toString(16).padStart` por canal. */
const HEX_TABLE: string[] = Array.from({ length: 256 }, (_, i) =>
  i.toString(16).padStart(2, "0"),
);

/** Pré-compilado uma única vez no módulo (flag `i` dispensa `toLowerCase`). */
const RGB_FN_RE = /^rgba?\(\s*([^)]+?)\s*\)$/i;

function hexDigitValue(code: number): number {
  if (code >= 48 && code <= 57) return code - 48; // 0-9
  if (code >= 97 && code <= 102) return code - 97 + 10; // a-f
  if (code >= 65 && code <= 70) return code - 65 + 10; // A-F
  return -1;
}

function clamp255(value: number): number {
  return value < 0 ? 0 : value > 255 ? 255 : Math.round(value);
}

function parseChannel(part: string): number | null {
  const value = part.trim();
  if (value.endsWith("%")) {
    const pct = Number.parseFloat(value.slice(0, -1));
    if (!Number.isFinite(pct)) return null;
    return clamp255((pct * 255) / 100);
  }
  const num = Number.parseFloat(value);
  if (!Number.isFinite(num)) return null;
  return clamp255(num);
}

/**
 * Converte `"#rgb"`, `"#rrggbb"` ou `"rgb()/rgba()"` em `[r, g, b]`.
 * Retorna `null` se o formato não for suportado. O caminho quente
 * (hex) não usa regex nem aloca arrays intermediários.
 */
export function parseCssColor(input: string): RGBColor | null {
  const value = input.trim();

  if (value.charCodeAt(0) === 35 /* # */) {
    if (value.length === 4) {
      const r = hexDigitValue(value.charCodeAt(1));
      const g = hexDigitValue(value.charCodeAt(2));
      const b = hexDigitValue(value.charCodeAt(3));
      if (r < 0 || g < 0 || b < 0) return null;
      return [r * 17, g * 17, b * 17];
    }
    if (value.length === 7) {
      const r1 = hexDigitValue(value.charCodeAt(1));
      const r2 = hexDigitValue(value.charCodeAt(2));
      const g1 = hexDigitValue(value.charCodeAt(3));
      const g2 = hexDigitValue(value.charCodeAt(4));
      const b1 = hexDigitValue(value.charCodeAt(5));
      const b2 = hexDigitValue(value.charCodeAt(6));
      if (r1 < 0 || r2 < 0 || g1 < 0 || g2 < 0 || b1 < 0 || b2 < 0) return null;
      return [r1 * 16 + r2, g1 * 16 + g2, b1 * 16 + b2];
    }
    return null;
  }

  const match = RGB_FN_RE.exec(value);
  if (!match) return null;
  const parts = match[1].split(",");
  if (parts.length < 3) return null;
  const r = parseChannel(parts[0]);
  const g = parseChannel(parts[1]);
  const b = parseChannel(parts[2]);
  if (r === null || g === null || b === null) return null;
  return [r, g, b];
}

function rgbToHex([r, g, b]: RGBColor): string {
  return `#${HEX_TABLE[clamp255(r)]}${HEX_TABLE[clamp255(g)]}${HEX_TABLE[clamp255(b)]}`;
}

/**
 * Cor sólida de UMA barra (`index` de `total`), interpolada de `from` até `to`.
 * Para a paleta inteira prefira `buildBarPalette` (parse único, um loop).
 */
export function interpolateBarColor(
  from: string,
  to: string,
  index: number,
  total: number,
): string {
  const start = parseCssColor(from);
  if (!start) return from;
  const end = parseCssColor(to);
  if (!end || total <= 1 || index <= 0) return rgbToHex(start);
  if (index >= total - 1) return rgbToHex(end);
  const t = index / (total - 1);
  return rgbToHex([
    start[0] + (end[0] - start[0]) * t,
    start[1] + (end[1] - start[1]) * t,
    start[2] + (end[2] - start[2]) * t,
  ]);
}

/**
 * Paleta com uma cor sólida por barra (`total` cores, de `from` até `to`).
 * Faz o parse das cores UMA única vez e preenche o array em um único loop,
 * com deltas pré-calculados e lookup direto na tabela hex — O(total),
 * sem alocações intermediárias por barra.
 */
export function buildBarPalette(
  from: string,
  to: string,
  total: number,
): string[] {
  if (total <= 0) return [];
  const start = parseCssColor(from);
  if (!start) return Array.from({ length: total }, () => from);
  const end = parseCssColor(to);
  if (!end) {
    const flat = rgbToHex(start);
    return Array.from({ length: total }, () => flat);
  }
  if (total === 1) return [rgbToHex(start)];

  const palette = new Array<string>(total);
  const sr = start[0];
  const sg = start[1];
  const sb = start[2];
  const dr = end[0] - sr;
  const dg = end[1] - sg;
  const db = end[2] - sb;
  const denom = total - 1;
  for (let i = 0; i < total; i++) {
    const t = i / denom;
    palette[i] =
      `#${HEX_TABLE[clamp255(sr + dr * t)]}` +
      `${HEX_TABLE[clamp255(sg + dg * t)]}` +
      `${HEX_TABLE[clamp255(sb + db * t)]}`;
  }
  return palette;
}
