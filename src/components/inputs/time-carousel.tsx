import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { cn } from "cn";
import { useRenderSync } from "@/hooks/useRenderSync";
import {
  scrollBehavior,
} from "./date-picker-utils";

const ITEM_HEIGHT = 24;
const ITENS_VISIVEIS = 8;
const PADDING_CENTRALIZACAO = ((ITENS_VISIVEIS - 1) * ITEM_HEIGHT) / 2;
const LIMIAR_ARRANQUE = 5;

// ---------------------------------------------------------------------------
// Carrossel de hora/minuto/segundo (scroll + drag + teclado)
//
// Acessibilidade: `listbox` de seleção única com `aria-activedescendant`
// (o foco fica no listbox e a opção ativa é anunciada). ↑/↓ movem um item,
// PageUp/PageDown movem 5, Home/End vão ao primeiro/último. Itens
// indisponíveis (`isDisabled`) são pulados pelo teclado e ignorados no clique.
// ---------------------------------------------------------------------------

const PASSO_PAGINA = 5;

type CarrosselTempoProps = {
  /** Valor selecionado (precisa estar em `valores`; senão usa o mais próximo). */
  valor: number;
  /** Maior valor quando `valores` não é informado (lista de 0 até `max`). */
  max?: number;
  /** Lista de valores mostrados, em ordem crescente (ex.: passos de 5 minutos). */
  valores?: number[];
  ariaLabel: string;
  onChange: (valor: number) => void;
  /** Marca um valor como indisponível (fica apagado na lista). */
  isDisabled?: (valor: number) => boolean;
  /** Texto anunciado junto ao valor (ex.: "horas"). Opcional. */
  unidade?: string;
  className?: string;
};

function indiceMaisProximo(valores: number[], valor: number): number {
  let melhor = 0;
  for (let i = 0; i < valores.length; i++) {
    if (Math.abs(valores[i] - valor) < Math.abs(valores[melhor] - valor))
      melhor = i;
  }
  return melhor;
}

const CarrosselTempo = ({
  valor,
  max = 59,
  valores: valoresProp,
  ariaLabel,
  onChange,
  isDisabled,
  unidade,
  className,
}: CarrosselTempoProps) => {
  const baseId = useId();
  const itens = useMemo(
    () => valoresProp ?? Array.from({ length: max + 1 }, (_, i) => i),
    [valoresProp, max],
  );
  const ultimo = itens.length - 1;
  const indiceValor = indiceMaisProximo(itens, valor);

  const ref = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<number | null>(null);
  const arrastandoRef = useRef(false);
  const arrastouRef = useRef(false);
  const ultimoYRef = useRef<number | null>(null);
  const indiceRef = useRef(indiceValor);
  const [indice, setIndice] = useState(indiceValor);

  // Valores mais recentes para o listener de wheel (registrado uma vez).
  const latestRef = useRef({ itens, valor, onChange, isDisabled });
  useLayoutEffect(() => {
    latestRef.current = { itens, valor, onChange, isDisabled };
  });

  useRenderSync([indiceValor], () => setIndice(indiceValor));

  useEffect(() => {
    indiceRef.current = indiceValor;
    ref.current?.scrollTo({ top: indiceValor * ITEM_HEIGHT });
  }, [indiceValor]);

  useEffect(
    () => () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    },
    [],
  );

  const limitar = (i: number) => Math.min(ultimo, Math.max(0, i));

  const commit = (indiceNovo: number) => {
    const novo = itens[limitar(indiceNovo)];
    if (novo === undefined || isDisabled?.(novo)) return;
    if (novo !== valor) onChange(novo);
  };

  /** Próximo índice habilitado a partir de `de` na direção `direcao`. */
  const proximoHabilitado = (de: number, direcao: 1 | -1): number => {
    for (let i = limitar(de); i >= 0 && i <= ultimo; i += direcao) {
      if (!isDisabled?.(itens[i])) return i;
    }
    return indiceRef.current;
  };

  const alinhar = () => {
    if (!ref.current || arrastandoRef.current) return;
    const indiceNovo = limitar(Math.round(ref.current.scrollTop / ITEM_HEIGHT));
    ref.current.scrollTo({ top: indiceNovo * ITEM_HEIGHT, behavior: scrollBehavior() });
    indiceRef.current = indiceNovo;
    setIndice(indiceNovo);
    commit(indiceNovo);
  };

  const handleScroll = () => {
    if (!ref.current) return;
    const proximo = limitar(Math.round(ref.current.scrollTop / ITEM_HEIGHT));
    indiceRef.current = proximo;
    setIndice(proximo);
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(alinhar, 150);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    arrastandoRef.current = true;
    arrastouRef.current = false;
    ultimoYRef.current = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!arrastandoRef.current || ultimoYRef.current === null) return;
    if (!ref.current) return;
    const delta = ultimoYRef.current - event.clientY;
    if (Math.abs(delta) > LIMIAR_ARRANQUE) arrastouRef.current = true;
    ref.current.scrollTop += delta;
    ultimoYRef.current = event.clientY;
  };

  const selecionar = (indiceNovo: number) => {
    indiceRef.current = indiceNovo;
    setIndice(indiceNovo);
    ref.current?.scrollTo({
      top: indiceNovo * ITEM_HEIGHT,
      behavior: scrollBehavior(),
    });
    commit(indiceNovo);
  };

  const clicar = (event: PointerEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const y =
      event.clientY - rect.top + ref.current.scrollTop - PADDING_CENTRALIZACAO;
    // O item i ocupa [i * ITEM_HEIGHT, (i + 1) * ITEM_HEIGHT): floor, não round.
    selecionar(limitar(Math.floor(y / ITEM_HEIGHT)));
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const arrastou = arrastouRef.current;
    arrastandoRef.current = false;
    ultimoYRef.current = null;
    if (arrastou) {
      alinhar();
    } else {
      clicar(event);
    }
  };

  const moverTeclado = (delta: number) => {
    const direcao = delta > 0 ? 1 : -1;
    const alvo = proximoHabilitado(indiceRef.current + delta, direcao);
    if (alvo !== indiceRef.current) selecionar(alvo);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handler = (event: WheelEvent) => {
      event.preventDefault();
      const { itens, valor, onChange, isDisabled } = latestRef.current;
      const ultimo = itens.length - 1;
      const { deltaY, deltaMode } = event;
      if (deltaY === 0) return;
      const normalizedDelta =
        deltaMode === 1
          ? deltaY * ITEM_HEIGHT
          : deltaMode === 2
            ? deltaY * ITEM_HEIGHT * ITENS_VISIVEIS
            : deltaY;
      const direcao = Math.sign(normalizedDelta);
      const magnitude = Math.abs(normalizedDelta);
      const passos = Math.max(1, Math.min(5, Math.round(magnitude / 90)));
      const base = indiceRef.current;
      const proximo = Math.min(ultimo, Math.max(0, base + direcao * passos));
      if (proximo === base) return;
      indiceRef.current = proximo;
      setIndice(proximo);
      el.scrollTo({ top: proximo * ITEM_HEIGHT, behavior: scrollBehavior() });
      const novo = itens[proximo];
      if (novo !== valor && !isDisabled?.(novo)) onChange(novo);
    };
    el.addEventListener("wheel", handler, { passive: false });
    return () => {
      el.removeEventListener("wheel", handler);
    };
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case "ArrowUp":
        event.preventDefault();
        moverTeclado(-1);
        break;
      case "ArrowDown":
        event.preventDefault();
        moverTeclado(1);
        break;
      case "PageUp":
        event.preventDefault();
        moverTeclado(-PASSO_PAGINA);
        break;
      case "PageDown":
        event.preventDefault();
        moverTeclado(PASSO_PAGINA);
        break;
      case "Home": {
        event.preventDefault();
        const alvo = proximoHabilitado(0, 1);
        if (alvo !== indiceRef.current) selecionar(alvo);
        break;
      }
      case "End": {
        event.preventDefault();
        const alvo = proximoHabilitado(ultimo, -1);
        if (alvo !== indiceRef.current) selecionar(alvo);
        break;
      }
      case "Enter":
      case " ":
        event.preventDefault();
        selecionar(indice);
        break;
    }
  };

  const optionId = (i: number) => `${baseId}-opcao-${i}`;

  return (
    <div className={cn("relative", className)}>
      <div
        ref={ref}
        role="listbox"
        aria-label={ariaLabel}
        aria-activedescendant={itens.length ? optionId(indice) : undefined}
        tabIndex={0}
        onScroll={handleScroll}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative w-16 cursor-grab touch-none overflow-y-auto rounded-md border border-border bg-background outline-none select-none focus-visible:ring-1 focus-visible:ring-ring active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ height: ITENS_VISIVEIS * ITEM_HEIGHT }}
      >
        <div style={{ paddingBlock: PADDING_CENTRALIZACAO }}>
          {itens.map((item, i) => {
            const desabilitado = isDisabled?.(item) ?? false;
            return (
              <div
                key={item}
                id={optionId(i)}
                role="option"
                aria-selected={i === indice}
                aria-disabled={desabilitado || undefined}
                aria-label={
                  unidade ? `${String(item).padStart(2, "0")} ${unidade}` : undefined
                }
                className={cn(
                  "flex h-6 cursor-pointer items-center justify-center text-sm tabular-nums transition-colors motion-reduce:transition-none",
                  i === indice
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-muted-foreground hover:text-foreground",
                  desabilitado && "cursor-not-allowed line-through opacity-35",
                )}
              >
                {String(item).padStart(2, "0")}
              </div>
            );
          })}
        </div>
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 h-6 -translate-y-1/2 border-y border-border bg-muted/30"
      />
    </div>
  );
};

export type { CarrosselTempoProps };
export { CarrosselTempo };
