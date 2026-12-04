import axe, { type RunOptions } from "axe-core";
import { expect } from "vitest";

/**
 * Roda o axe-core sobre `container` e falha o teste listando cada violação.
 * Regras dependentes de layout/cores reais (que o jsdom não calcula) ficam desligadas.
 */
export async function expectNoA11yViolations(
  container: Element = document.body,
  options: RunOptions = {},
) {
  const results = await axe.run(container, {
    ...options,
    rules: {
      "color-contrast": { enabled: false },
      region: { enabled: false },
      ...(options.rules ?? {}),
    },
  });
  const message = results.violations
    .map(
      (v) =>
        `[${v.impact}] ${v.id}: ${v.help}\n` +
        v.nodes.map((n) => `   -> ${n.target.join(" ")}\n      ${n.failureSummary}`).join("\n"),
    )
    .join("\n\n");
  expect(results.violations, message).toHaveLength(0);
}
