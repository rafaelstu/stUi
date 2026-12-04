import {
  Component,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StSidebar } from "@/components/st-sidebar";
import type { StNavGroupData } from "@/components/st-nav-group";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { demos } from "./demos/registry";
import { InstallCommands } from "./demos/_shared/install-commands";
import { normalizeText, searchDemos, type DemoSearchResult } from "./demos/search";
import {
  DEMO_CATEGORIES,
  type DemoCategory,
  type DemoDefinition,
  type DemoSectionDefinition,
} from "./demos/_shared/types";

// ---------------------------------------------------------------------------
// Roteamento por hash: "#/<demo>" ou "#/<demo>/<secao>"
// ---------------------------------------------------------------------------

function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value; // hash malformado (ex.: "#/%E0") não pode derrubar o app
  }
}

function parseHash(hash: string) {
  const [demoId = "", sectionId = ""] = hash.replace(/^#\/?/, "").split("/");
  return { demoId: safeDecode(demoId), sectionId: safeDecode(sectionId) };
}

function useHashRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

const demoHref = (demoId: string, sectionId?: string) =>
  `#/${demoId}${sectionId ? `/${sectionId}` : ""}`;

// ---------------------------------------------------------------------------
// Tema claro/escuro (classe `dark` no <html>, persistida no localStorage)
// ---------------------------------------------------------------------------

// localStorage lança SecurityError com cookies bloqueados ou em iframe sandboxed.
function readTheme(): string | null {
  try {
    return localStorage.getItem("stui-theme");
  } catch {
    return null;
  }
}

function useTheme() {
  const [dark, setDark] = useState(() => {
    const saved = readTheme();
    if (saved) return saved === "dark";
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  });
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("stui-theme", dark ? "dark" : "light");
    } catch {
      // sem persistência; o tema continua valendo nesta sessão
    }
  }, [dark]);
  return [dark, setDark] as const;
}

// ---------------------------------------------------------------------------
// Error boundary: uma seção quebrada não derruba a página inteira
// ---------------------------------------------------------------------------

class SectionBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }
  render() {
    if (this.state.error) {
      return (
        <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          Falha ao renderizar esta demo: {this.state.error.message}
        </div>
      );
    }
    return this.props.children;
  }
}

// ---------------------------------------------------------------------------
// Realce dos termos buscados
// ---------------------------------------------------------------------------

function Highlight({ text, query }: { text: string; query: string }) {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  const haystack = normalizeText(text);
  // Índices só batem se a normalização preservar o tamanho (letras acentuadas pré-compostas).
  if (terms.length === 0 || haystack.length !== text.length) return text;

  const marked = new Array<boolean>(text.length).fill(false);
  for (const term of terms) {
    for (let i = haystack.indexOf(term); i !== -1; i = haystack.indexOf(term, i + 1)) {
      marked.fill(true, i, i + term.length);
    }
  }

  const parts: ReactNode[] = [];
  let start = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || marked[i] !== marked[start]) {
      const chunk = text.slice(start, i);
      parts.push(
        marked[start] ? (
          <mark key={start} className="rounded-sm bg-primary/15 px-0.5 text-inherit">
            {chunk}
          </mark>
        ) : (
          chunk
        ),
      );
      start = i;
    }
  }
  return parts;
}

// ---------------------------------------------------------------------------
// Navegação: a própria StSidebar da biblioteca, com as demos por categoria
// ---------------------------------------------------------------------------

const CATEGORY_ICONS: Record<DemoCategory, string> = {
  Dashboards: "layout-dashboard",
  UI: "component",
  Inputs: "text-cursor-input",
  Tabelas: "table",
  Gráficos: "chart-column",
  Dados: "database",
  Navegação: "panel-left",
  Layouts: "layout-template",
  Loaders: "loader",
};

const NAV_DATA: StNavGroupData[] = DEMO_CATEGORIES.map((category) => ({
  id: category,
  title: category,
  items: demos
    .filter((demo) => demo.category === category)
    .map((demo) => ({
      title: demo.title,
      icon: CATEGORY_ICONS[category],
      url: demoHref(demo.id),
      // A busca do menu também casa componentes, palavras-chave e seções.
      keywords: [
        ...(demo.components ?? []),
        ...(demo.keywords ?? []),
        ...demo.sections.map((section) => section.title),
      ],
    })),
})).filter((group) => group.items.length > 0);

const HOME_ITEM = { title: "Início", icon: "house", url: "#/" };

// ---------------------------------------------------------------------------
// Páginas
// ---------------------------------------------------------------------------

function DemoSection({
  demoId,
  section,
}: {
  demoId: string;
  section: DemoSectionDefinition;
}) {
  const headingId = `${demoId}--${section.id}`;
  return (
    <section
      id={headingId}
      aria-labelledby={`${headingId}-title`}
      className="scroll-mt-20 overflow-hidden rounded-xl border bg-card"
    >
      <div className="flex flex-col gap-1 border-b px-4 py-3">
        <h2 id={`${headingId}-title`} className="text-base font-semibold">
          <a
            href={demoHref(demoId, section.id)}
            className="outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {section.title}
          </a>
        </h2>
        {section.description ? (
          <div className="text-sm text-muted-foreground">{section.description}</div>
        ) : null}
        {section.props?.length ? (
          <ul aria-label="Props usadas" className="mt-1 flex flex-wrap gap-1">
            {section.props.map((p) => (
              <li key={p}>
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{p}</code>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div
        className={cn(
          "bg-background",
          section.layout === "full" ? "p-0" : "p-4 sm:p-6",
          section.layout === "center" && "flex justify-center",
        )}
      >
        <SectionBoundary>{section.render()}</SectionBoundary>
      </div>
      {section.code ? (
        <details className="border-t">
          <summary className="cursor-pointer px-4 py-2 text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
            Ver código
          </summary>
          <pre className="overflow-x-auto bg-muted/50 px-4 py-3 text-xs">
            <code>{section.code.trim()}</code>
          </pre>
        </details>
      ) : null}
    </section>
  );
}

function DemoPage({ demo, sectionId }: { demo: DemoDefinition; sectionId: string }) {
  useEffect(() => {
    const target = sectionId
      ? document.getElementById(`${demo.id}--${sectionId}`)
      : null;
    if (target) target.scrollIntoView({ block: "start" });
    else window.scrollTo({ top: 0 });
  }, [demo.id, sectionId]);

  useEffect(() => {
    document.title = `${demo.title} · stUi`;
  }, [demo.title]);

  return (
    <article className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{demo.category}</Badge>
          {demo.components?.map((c) => (
            <Badge key={c} variant="outline" className="h-auto max-w-full whitespace-normal wrap-anywhere">
              {c}
            </Badge>
          ))}
        </div>
        <h1 className="text-2xl font-bold tracking-tight wrap-anywhere">{demo.title}</h1>
        <p className="max-w-3xl text-muted-foreground">{demo.description}</p>
        <InstallCommands components={demo.components} />
        {demo.sections.length > 1 ? (
          <nav aria-label="Nesta página" className="mt-2">
            <ul className="flex flex-wrap gap-2">
              {demo.sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={demoHref(demo.id, s.id)}
                    className="inline-block rounded-full border px-3 py-1 text-xs outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </header>
      {demo.sections.map((section) => (
        <DemoSection key={section.id} demoId={demo.id} section={section} />
      ))}
    </article>
  );
}

function HomePage({ results, query }: { results: DemoSearchResult[]; query: string }) {
  useEffect(() => {
    document.title = "stUi · Componentes";
  }, []);
  const total = demos.reduce((n, d) => n + d.sections.length, 0);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">
          st<span className="text-primary">Ui</span>
        </h1>
        <p className="max-w-3xl text-muted-foreground">
          Biblioteca de componentes React acessíveis — {demos.length} páginas de
          demo com {total} exemplos. Use a busca do menu (<kbd className="rounded border px-1 text-xs">Ctrl K</kbd>) para
          encontrar componentes, props e dashboards.
        </p>
      </header>

      {query ? (
        <p className="text-sm text-muted-foreground">
          {results.length} resultado(s) para “{query}”
        </p>
      ) : null}

      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {results.map(({ demo, sections }) => (
          <li key={demo.id} className="flex flex-col gap-2 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40">
            <div className="flex items-center justify-between gap-2">
              <a
                href={demoHref(demo.id)}
                className="font-semibold outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Highlight text={demo.title} query={query} />
              </a>
              <Badge variant="secondary">{demo.category}</Badge>
            </div>
            <p className="line-clamp-2 text-sm text-muted-foreground">{demo.description}</p>
            {query && sections.length > 0 ? (
              <ul aria-label={`Seções de ${demo.title}`} className="flex flex-wrap gap-1">
                {sections.slice(0, 6).map((s) => (
                  <li key={s.id}>
                    <a
                      href={demoHref(demo.id, s.id)}
                      className="inline-block rounded-full bg-muted px-2 py-0.5 text-xs outline-none hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Highlight text={s.title} query={query} />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <span className="text-xs text-muted-foreground">
                {demo.sections.length} exemplo(s)
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

export default function App() {
  const { demoId, sectionId } = useHashRoute();
  const [dark, setDark] = useTheme();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const results = useMemo(() => searchDemos(demos, deferredQuery), [deferredQuery]);
  const activeDemo = demos.find((d) => d.id === demoId);

  return (
    <SidebarProvider>
      <a
        href="#conteudo"
        onClick={(e) => {
          // o hash é a rota das demos: foca o conteúdo sem navegar
          e.preventDefault();
          document.getElementById("conteudo")?.focus();
        }}
        className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Pular para o conteúdo
      </a>

      <StSidebar
        data={NAV_DATA}
        navLabel="Demos"
        homeItem={HOME_ITEM}
        activeUrl={activeDemo ? demoHref(activeDemo.id) : HOME_ITEM.url}
        searchPlaceholder="Buscar componentes…"
        onSearchChange={setQuery}
        navHeader={
          <a
            href="#/"
            className="flex items-center px-2 text-lg font-bold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            st<span className="text-primary">Ui</span>
          </a>
        }
      />

      <SidebarInset id="conteudo" tabIndex={-1} className="outline-none">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur">
          <SidebarTrigger />
          <span className="text-sm text-muted-foreground">
            {activeDemo ? `${activeDemo.category} / ${activeDemo.title}` : `${demos.length} demos`}
          </span>
          <Button
            variant="outline"
            size="icon"
            className="ml-auto"
            aria-label={dark ? "Usar tema claro" : "Usar tema escuro"}
            onClick={() => setDark((d) => !d)}
          >
            {dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
          </Button>
        </header>

        <div className="min-w-0 px-4 py-6 sm:px-8">
          {activeDemo ? (
            <DemoPage demo={activeDemo} sectionId={sectionId} />
          ) : (
            <HomePage results={results} query={deferredQuery} />
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
