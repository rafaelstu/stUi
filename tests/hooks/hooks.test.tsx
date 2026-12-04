import { act, render, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useRef, useState } from "react";
import { useHtmlDarkMode } from "@/hooks/use-html-dark-mode";
import { useIsMobile } from "@/hooks/use-mobile";
import { useIsScrollable } from "@/hooks/use-is-scrollable";
import { useRenderSync } from "@/hooks/useRenderSync";

afterEach(() => {
  document.documentElement.classList.remove("dark");
});

describe("useHtmlDarkMode", () => {
  it("lê a classe dark no primeiro render e reage a mudanças", async () => {
    document.documentElement.classList.add("dark");
    const { result } = renderHook(() => useHtmlDarkMode());
    expect(result.current).toBe(true);
    await act(async () => {
      document.documentElement.classList.remove("dark");
      await Promise.resolve();
    });
    expect(result.current).toBe(false);
  });

  it("explicitTheme tem prioridade e, ao sair, volta ao valor real", () => {
    document.documentElement.classList.add("dark");
    const { result, rerender } = renderHook(({ t }: { t?: "light" | "dark" }) => useHtmlDarkMode(t), {
      initialProps: { t: "light" as "light" | "dark" | undefined },
    });
    expect(result.current).toBe(false);
    rerender({ t: undefined });
    expect(result.current).toBe(true);
  });
});

describe("useIsMobile", () => {
  it("reflete a largura da janela e o evento resize", () => {
    const original = window.innerWidth;
    Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: 500 });
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(true);
    act(() => {
      window.innerWidth = 1024;
      window.dispatchEvent(new Event("resize"));
    });
    expect(result.current).toBe(false);
    window.innerWidth = original;
  });
});

describe("useRenderSync", () => {
  function Teste({ valor, runOnMount = false, onSync }: { valor: number; runOnMount?: boolean; onSync: () => void }) {
    const [, setX] = useState(0);
    useRenderSync([valor], () => {
      onSync();
      setX(valor);
    }, runOnMount);
    return null;
  }

  it("só executa quando as deps mudam", () => {
    const onSync = vi.fn();
    const { rerender } = render(<Teste valor={1} onSync={onSync} />);
    expect(onSync).not.toHaveBeenCalled();
    rerender(<Teste valor={1} onSync={onSync} />);
    expect(onSync).not.toHaveBeenCalled();
    rerender(<Teste valor={2} onSync={onSync} />);
    expect(onSync).toHaveBeenCalledTimes(1);
  });

  it("runOnMount executa também no primeiro render", () => {
    const onSync = vi.fn();
    render(<Teste valor={1} runOnMount onSync={onSync} />);
    expect(onSync).toHaveBeenCalledTimes(1);
  });
});

describe("useIsScrollable", () => {
  function Lista() {
    const ref = useRef<HTMLDivElement>(null);
    const rolavel = useIsScrollable(ref);
    return (
      <div ref={ref} data-testid="lista" data-rolavel={String(rolavel)} />
    );
  }

  it("true quando o conteúdo excede a altura visível", () => {
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(300);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
    const { getByTestId } = render(<Lista />);
    expect(getByTestId("lista")).toHaveAttribute("data-rolavel", "true");
    vi.restoreAllMocks();
  });

  it("false quando cabe", () => {
    const { getByTestId } = render(<Lista />);
    expect(getByTestId("lista")).toHaveAttribute("data-rolavel", "false");
  });
});
