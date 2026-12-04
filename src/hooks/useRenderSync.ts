import { useState } from "react";

/**
 * Executa `onChange` durante o render sempre que algum item de `deps` mudar
 * (comparação com Object.is, como nas deps de um efeito).
 *
 * Substitui o padrão `useEffect(() => setX(...), [deps])` usado só para
 * derivar estado de props: o ajuste acontece no mesmo render, sem o render
 * extra em cascata. `onChange` só pode chamar setters do próprio componente.
 * Com `runOnMount`, também executa no primeiro render (como o efeito faria).
 */
export function useRenderSync(
  deps: readonly unknown[],
  onChange: () => void,
  runOnMount = false,
) {
  const [previousDeps, setPreviousDeps] = useState<readonly unknown[] | null>(
    () => (runOnMount ? null : deps),
  );

  if (
    previousDeps === null ||
    previousDeps.length !== deps.length ||
    deps.some((dep, index) => !Object.is(dep, previousDeps[index]))
  ) {
    setPreviousDeps(deps);
    onChange();
  }
}
