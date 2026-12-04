/**
 * Remove acentos/diacríticos e converte para minúsculas — útil para busca
 * "sem acento" (`"Ação"` → `"acao"`). Valores nulos/indefinidos viram `""`.
 */
export const normalize = (str: string) =>
  str
    ?.normalize?.("NFD")
    ?.replace(/[̀-ͯ]/g, "")
    ?.toLowerCase?.() ?? "";

/**
 * Como `normalize`, mas mantém só `[a-z0-9]` — chave estável para comparar
 * rótulos (`"São Paulo - SP"` → `"saopaulosp"`).
 */
export const normalizeKey = (str: string) =>
  normalize(String(str ?? "")).replace(/[^a-z0-9]/g, "");
