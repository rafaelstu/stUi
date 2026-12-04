import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useHtmlDarkMode } from "@/hooks/use-html-dark-mode";

// shiki é carregado sob demanda (chunk separado); só o demo site usa.
let highlighter: Promise<(code: string, dark: boolean) => string> | undefined;
function getHighlighter() {
  highlighter ??= Promise.all([
    import("shiki/core"),
    import("shiki/engine/javascript"),
    import("shiki/langs/tsx.mjs"),
    import("shiki/themes/github-light.mjs"),
    import("shiki/themes/github-dark.mjs"),
  ]).then(async ([core, engine, tsx, light, dark]) => {
    const h = await core.createHighlighterCore({
      langs: [tsx.default],
      themes: [light.default, dark.default],
      engine: engine.createJavaScriptRegexEngine(),
    });
    return (code, isDark) =>
      h.codeToHtml(code, { lang: "tsx", theme: isDark ? "github-dark" : "github-light" });
  });
  return highlighter;
}

/** Código com realce de sintaxe (tema claro/escuro) e botão de copiar. */
export function CodeBlock({ code, highlight = true }: { code: string; highlight?: boolean }) {
  const dark = useHtmlDarkMode();
  const [html, setHtml] = useState<string>();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!highlight) return;
    let cancelled = false;
    getHighlighter()
      .then((hl) => !cancelled && setHtml(hl(code, dark)))
      .catch(() => {}); // sem realce: cai no <pre> simples
    return () => {
      cancelled = true;
    };
  }, [code, dark, highlight]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = () =>
    navigator.clipboard?.writeText(code).then(() => setCopied(true)).catch(() => {});

  return (
    <div className="relative">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={copy}
        aria-label={copied ? "Código copiado" : "Copiar código"}
        className="absolute top-2 right-2 z-10 gap-1 text-xs"
      >
        {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
        {copied ? "Copiado!" : "Copiar"}
      </Button>
      <span className="sr-only" role="status">
        {copied ? "Código copiado" : ""}
      </span>
      {html ? (
        <div
          className="overflow-x-auto text-xs [&_pre]:!bg-transparent [&_pre]:p-4 [&_pre]:pr-24"
          // HTML gerado pelo shiki a partir de código-fonte do próprio repositório.
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre className="overflow-x-auto p-4 pr-24 text-xs">
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}
