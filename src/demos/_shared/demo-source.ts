// Fontes `*.demo.tsx` como texto, carregadas sob demanda (um chunk por arquivo).
const raws = import.meta.glob<string>("../**/*.demo.tsx", {
  query: "?raw",
  import: "default",
});

/**
 * Extrai o JSX de `render` da seção `sectionId` do arquivo da demo.
 * shortcut: assume o formato do prettier (seção em `    {` ... `    },`, 4 espaços);
 * seções geradas por `.map` ou fora desse formato devolvem `null` (sem código).
 */
export function extractSectionSource(source: string, sectionId: string): string | null {
  const lines = source.split("\n");
  const idLine = lines.findIndex((l) => l.trim() === `id: "${sectionId}",`);
  if (idLine < 0) return null;
  const start = lines.findIndex((l, i) => i > idLine && /^\s+render: \(\) =>/.test(l));
  const end = lines.findIndex((l, i) => i > idLine && /^ {4}\},?$/.test(l));
  if (start < 0 || end < 0 || start > end) return null;
  let body = lines.slice(start, end);
  if (/^\s+render: \(\) => \($/.test(body[0]) && /^\s+\),?$/.test(body[body.length - 1])) {
    body = body.slice(1, -1);
  } else {
    body[0] = body[0].replace(/render: \(\) => /, "");
    body[body.length - 1] = body[body.length - 1].replace(/,$/, "");
  }
  const indent = Math.min(...body.filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length));
  return body.map((l) => l.slice(indent)).join("\n");
}

/** `file` vem do glob do registry (`./components/x.demo.tsx`). */
export async function loadSectionSource(file: string, sectionId: string) {
  const load = raws[file.replace(/^\.\//, "../")];
  return load ? extractSectionSource(await load(), sectionId) : null;
}
