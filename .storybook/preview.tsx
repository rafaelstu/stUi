import type { Preview } from "@storybook/react-vite";
import { withThemeByClassName } from "@storybook/addon-themes";
import "../src/index.css";

const preview: Preview = {
  parameters: {
    layout: "padded",
    controls: {
      expanded: true,
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // "error" faz os testes de acessibilidade do addon falharem em violações.
      test: "error",
    },
    docs: {
      toc: true,
    },
    options: {
      storySort: {
        order: ["Introdução", "UI", "Inputs", "Tabelas", "Gráficos", "Dados", "Navegação", "Layouts", "Loaders", "*"],
      },
    },
  },
  decorators: [
    withThemeByClassName({
      themes: { claro: "", escuro: "dark" },
      defaultTheme: "claro",
      parentSelector: "html",
    }),
  ],
  tags: ["autodocs"],
};

export default preview;
