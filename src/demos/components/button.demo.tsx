import { Download, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoItem, DemoRow, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

const VARIANTS = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const;
const SIZES = ["xs", "sm", "default", "lg"] as const;
const ICON_SIZES = ["icon-xs", "icon-sm", "icon", "icon-lg"] as const;

function ClickDemo() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex flex-col gap-3">
      <DemoRow>
        <Button onClick={() => log("Salvar clicado")}>Salvar</Button>
        <Button variant="outline" onClick={() => log("Cancelar clicado")}>
          Cancelar
        </Button>
      </DemoRow>
      {view}
    </div>
  );
}

export default defineDemo({
  id: "button",
  title: "Button",
  category: "UI",
  description: "Botão base (Base UI) com variantes visuais, tamanhos e suporte a ícones.",
  components: ["Button"],
  keywords: ["botão", "acao", "cta", "icon button"],
  sections: [
    {
      id: "variantes",
      title: "Variantes",
      props: VARIANTS.map((v) => `variant="${v}"`),
      render: () => (
        <DemoRow>
          {VARIANTS.map((v) => (
            <Button key={v} variant={v}>
              {v}
            </Button>
          ))}
        </DemoRow>
      ),
    },
    {
      id: "tamanhos",
      title: "Tamanhos",
      props: SIZES.map((s) => `size="${s}"`),
      render: () => (
        <DemoRow>
          {SIZES.map((s) => (
            <Button key={s} size={s}>
              Tamanho {s}
            </Button>
          ))}
        </DemoRow>
      ),
    },
    {
      id: "com-icones",
      title: "Com ícones",
      description: "Ícones decorativos recebem aria-hidden; botões só com ícone precisam de aria-label.",
      props: ['data-icon="inline-start"', ...ICON_SIZES.map((s) => `size="${s}"`), "aria-label"],
      render: () => (
        <div className="flex flex-col gap-4">
          <DemoRow>
            <Button>
              <Plus data-icon="inline-start" aria-hidden /> Novo item
            </Button>
            <Button variant="outline">
              Exportar <Download data-icon="inline-end" aria-hidden />
            </Button>
          </DemoRow>
          <DemoRow>
            {ICON_SIZES.map((s) => (
              <DemoItem key={s} label={s}>
                <Button size={s} variant="destructive" aria-label="Excluir">
                  <Trash2 aria-hidden />
                </Button>
              </DemoItem>
            ))}
          </DemoRow>
        </div>
      ),
    },
    {
      id: "estados",
      title: "Estados",
      props: ["disabled", "aria-invalid"],
      render: () => (
        <DemoRow>
          <Button disabled>Desabilitado</Button>
          <Button variant="outline" disabled>
            Desabilitado
          </Button>
          <Button variant="outline" aria-invalid>
            Inválido
          </Button>
        </DemoRow>
      ),
    },
    {
      id: "eventos",
      title: "Eventos",
      props: ["onClick"],
      render: () => <ClickDemo />,
      code: `<Button onClick={() => salvar()}>Salvar</Button>`,
    },
  ],
});
