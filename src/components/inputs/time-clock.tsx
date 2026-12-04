import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "cn";

/** Qual ponteiro o mostrador edita. */
export type RelogioModo = "hora" | "minuto" | "segundo";

type RelogioTempoProps = {
  modo: RelogioModo;
  valor: number;
  /** Valores permitidos (passos). Para `hora`, use 0 a 23. */
  valores: number[];
  /** Chamado a cada mudança (clique, arrasto ou teclado). */
  onChange: (valor: number) => void;
  /** Chamado ao soltar o ponteiro ou ao apertar Enter (avança o ponteiro). */
  onCommit?: () => void;
  isDisabled?: (valor: number) => boolean;
  ariaLabel: string;
  className?: string;
};

const TAMANHO = 240;
const CENTRO = TAMANHO / 2;
const RAIO_FUNDO = 116;
const RAIO_EXTERNO = 94;
const RAIO_INTERNO = 60;
const RAIO_BOTAO = 17;

const UNIDADE: Record<RelogioModo, [string, string]> = {
  hora: ["hora", "horas"],
  minuto: ["minuto", "minutos"],
  segundo: ["segundo", "segundos"],
};

/** Texto anunciado pelo leitor de tela (ex.: "14 horas", "1 minuto"). */
function textoAcessivel(modo: RelogioModo, valor: number): string {
  const [singular, plural] = UNIDADE[modo];
  return `${valor} ${valor === 1 ? singular : plural}`;
}

/** Ângulo em graus, 0 no topo e crescendo no sentido horário. */
function anguloDoValor(modo: RelogioModo, valor: number): number {
  return modo === "hora" ? (valor % 12) * 30 : valor * 6;
}

function raioDoValor(modo: RelogioModo, valor: number): number {
  return modo === "hora" && valor >= 12 ? RAIO_INTERNO : RAIO_EXTERNO;
}

function ponto(angulo: number, raio: number) {
  const rad = (angulo * Math.PI) / 180;
  return { x: CENTRO + raio * Math.sin(rad), y: CENTRO - raio * Math.cos(rad) };
}

function rotuloHora(valor: number): string {
  if (valor === 0) return "00";
  return valor < 12 ? String(valor) : String(valor).padStart(2, "0");
}

/** Valor permitido mais próximo, considerando que o mostrador é circular. */
function maisProximoCircular(valores: number[], alvo: number, ciclo: number) {
  let melhor = valores[0];
  let melhorDist = Infinity;
  for (const v of valores) {
    const d = Math.abs(v - alvo);
    const dist = Math.min(d, ciclo - d);
    if (dist < melhorDist) {
      melhor = v;
      melhorDist = dist;
    }
  }
  return melhor;
}

const RelogioTempo = ({
  modo,
  valor,
  valores,
  onChange,
  onCommit,
  isDisabled,
  ariaLabel,
  className,
}: RelogioTempoProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const arrastandoRef = useRef(false);

  const valorDoPonto = (clientX: number, clientY: number): number | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = ((clientX - rect.left) / rect.width) * TAMANHO - CENTRO;
    const y = ((clientY - rect.top) / rect.height) * TAMANHO - CENTRO;
    const angulo = ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360;
    if (modo === "hora") {
      const posicao = Math.round(angulo / 30) % 12;
      const distancia = Math.hypot(x, y);
      const interno = distancia < (RAIO_EXTERNO + RAIO_INTERNO) / 2;
      return interno ? posicao + 12 : posicao;
    }
    const bruto = Math.round(angulo / 6) % 60;
    return maisProximoCircular(valores, bruto, 60);
  };

  const aplicarPonto = (clientX: number, clientY: number) => {
    const novo = valorDoPonto(clientX, clientY);
    if (novo === null || isDisabled?.(novo)) return;
    if (novo !== valor) onChange(novo);
  };

  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    arrastandoRef.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.currentTarget.focus({ preventScroll: true });
    aplicarPonto(event.clientX, event.clientY);
  };

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (!arrastandoRef.current) return;
    aplicarPonto(event.clientX, event.clientY);
  };

  const onPointerUp = (event: PointerEvent<SVGSVGElement>) => {
    if (!arrastandoRef.current) return;
    arrastandoRef.current = false;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    onCommit?.();
  };

  const mover = (direcao: 1 | -1, passos = 1) => {
    const lista = valores.filter((v) => !isDisabled?.(v));
    if (!lista.length) return;
    const atual = lista.indexOf(valor);
    let proximo: number;
    if (atual === -1) {
      proximo = direcao === 1
        ? (lista.find((v) => v > valor) ?? lista[0])
        : ([...lista].reverse().find((v) => v < valor) ?? lista[lista.length - 1]);
    } else {
      const n = lista.length;
      proximo = lista[(((atual + direcao * passos) % n) + n) % n];
    }
    if (proximo !== valor) onChange(proximo);
  };

  const onKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    const lista = valores.filter((v) => !isDisabled?.(v));
    switch (event.key) {
      case "ArrowUp":
      case "ArrowRight":
        event.preventDefault();
        mover(1);
        break;
      case "ArrowDown":
      case "ArrowLeft":
        event.preventDefault();
        mover(-1);
        break;
      case "PageUp":
        event.preventDefault();
        mover(1, modo === "hora" ? 3 : 5);
        break;
      case "PageDown":
        event.preventDefault();
        mover(-1, modo === "hora" ? 3 : 5);
        break;
      case "Home":
        event.preventDefault();
        if (lista.length && lista[0] !== valor) onChange(lista[0]);
        break;
      case "End":
        event.preventDefault();
        if (lista.length && lista[lista.length - 1] !== valor)
          onChange(lista[lista.length - 1]);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        onCommit?.();
        break;
    }
  };

  const rotulos =
    modo === "hora"
      ? Array.from({ length: 24 }, (_, v) => v)
      : Array.from({ length: 12 }, (_, i) => i * 5);

  const angulo = anguloDoValor(modo, valor);
  const raio = raioDoValor(modo, valor);
  const fim = ponto(angulo, raio);
  const temRotulo = modo === "hora" || valor % 5 === 0;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${TAMANHO} ${TAMANHO}`}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={valores[0]}
      aria-valuemax={valores[valores.length - 1]}
      aria-valuenow={valor}
      aria-valuetext={textoAcessivel(modo, valor)}
      data-modo={modo}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      className={cn(
        "size-60 shrink-0 cursor-pointer touch-none rounded-full outline-none select-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <circle cx={CENTRO} cy={CENTRO} r={RAIO_FUNDO} className="fill-muted" />
      <line
        x1={CENTRO}
        y1={CENTRO}
        x2={fim.x}
        y2={fim.y}
        strokeWidth={2}
        className="stroke-primary"
      />
      <circle cx={CENTRO} cy={CENTRO} r={3.5} className="fill-primary" />
      <circle cx={fim.x} cy={fim.y} r={RAIO_BOTAO} className="fill-primary" />
      {!temRotulo ? (
        <circle
          cx={fim.x}
          cy={fim.y}
          r={2.5}
          className="fill-primary-foreground"
        />
      ) : null}
      {rotulos.map((v) => {
        const interno = modo === "hora" && v >= 12;
        const p = ponto(anguloDoValor(modo, v), raioDoValor(modo, v));
        const selecionado = v === valor;
        const desabilitado = isDisabled?.(v) ?? false;
        return (
          <text
            key={v}
            x={p.x}
            y={p.y}
            textAnchor="middle"
            dominantBaseline="central"
            aria-hidden
            className={cn(
              "pointer-events-none tabular-nums",
              interno ? "text-[11px]" : "text-sm",
              selecionado
                ? "fill-primary-foreground font-medium"
                : interno
                  ? "fill-muted-foreground"
                  : "fill-foreground",
              desabilitado && !selecionado && "opacity-35",
            )}
          >
            {modo === "hora" ? rotuloHora(v) : String(v).padStart(2, "0")}
          </text>
        );
      })}
    </svg>
  );
};

export type { RelogioTempoProps };
export { RelogioTempo };
