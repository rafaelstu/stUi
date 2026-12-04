# stUi

Biblioteca de componentes React acessíveis, construída com TypeScript, [Base UI](https://base-ui.com), Tailwind CSS v4, ECharts, TanStack Table e dnd-kit.

- **Componentes de UI**: Button, Badge, Card, Dialog, Sheet, Popover, Tooltip, Toast, Avatar, Collapsible, Table, Skeleton, Spinner… exportados com prefixo `St` (`StButton`, `StDialog`, `stToast`…).
- **Inputs com label flutuante**: texto, prefixado, textarea, fieldset, dropzone de arquivos, autocomplete e multi-select (inclusive com paginação infinita), calendário, intervalo de datas, intervalo de meses, data e hora, hora, quadrimestre.
- **Dados**: `StTable` (ordenação, filtros, seleção, paginação, expansão, reordenação, ações, virtualização), `StKanban`, `StEventCalendar`, `StIndicatorCard`, `StBarListCard`, `StMetricBarList`.
- **Gráficos**: `StBarChart`, `StLineChart`, `StDonutChart`, `StPyramidChart`, com descrição acessível e tabela alternativa para leitores de tela.
- **Navegação e layout**: `StSidebar` (+ primitivos `StSidebar*`), `StNavGroup`, `StPageLayout`, `StPageSkeleton`, `StTitle`, loaders.

## Instalação

Os componentes são distribuídos como [registry do shadcn](https://ui.shadcn.com/docs/registry): o código é copiado para o seu projeto e usa os componentes `ui/` do seu shadcn. Requer um projeto com shadcn configurado (React 19, Tailwind CSS 4, alias `@/*` → `src/*`).

```bash
npx shadcn add https://rafaelstu.github.io/stUi/r/st-table.json
```

O CLI instala as dependências npm e os componentes shadcn que faltarem. A lista de itens está em `registry.json`.

Demos: https://rafaelstu.github.io/stUi/ · Storybook: https://rafaelstu.github.io/stUi/storybook/

O tema usa variáveis CSS no padrão shadcn/ui (`--primary`, `--background`, `--chart-1`…). O modo escuro é ativado pela classe `dark` no `<html>`. Veja `src/index.css`.

## Acessibilidade

Os componentes seguem os padrões do [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/): nomes acessíveis em pt-BR, navegação completa por teclado, foco gerenciado em popups, `aria-live` para mudanças dinâmicas, `aria-invalid`/`aria-describedby` em erros, alternativa por teclado no arrastar-e-soltar e respeito a `prefers-reduced-motion`. Os testes unitários rodam o [axe-core](https://github.com/dequelabs/axe-core), e o Storybook tem o addon de a11y configurado para falhar em violações.

## Desenvolvimento

| Comando | O que faz |
| --- | --- |
| `npm run dev` | App de demos com busca (`/` ou `Ctrl K`), em `http://localhost:5173/` |
| `npm run storybook` | Storybook em `http://localhost:6006` |
| `npm test` | Testes unitários (Vitest + Testing Library + axe) |
| `npm run typecheck` | Checagem de tipos |
| `npm run lint` | oxlint |
| `npm run registry:build` | Regenera `registry.json` (a partir de `src/index.ts`) e os JSON em `public/r/` |
| `npm run build` | `registry:build` + build estático do app de demos em `dist/` (o registry sai em `dist/r/`) |
| `npm run build-storybook` | Build estático do Storybook |

### Estrutura

```
src/components/      componentes (stories ao lado: *.stories.tsx)
src/layouts/         layouts de página
src/demos/           app de demos: components/*.demo.tsx, dashboards/*.demo.tsx
tests/               testes unitários (components/, utils/, hooks/, dashboards/)
```

### Criando uma demo

Crie `src/demos/components/<nome>.demo.tsx` exportando `defineDemo({...})` (veja `button.demo.tsx`). O arquivo aparece sozinho no app e na busca, e o teste `tests/demos.test.tsx` renderiza cada seção dele.
