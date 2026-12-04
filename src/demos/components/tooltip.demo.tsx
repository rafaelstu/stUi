import { InfoIcon, SaveIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DemoRow } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

export default defineDemo({
  id: "tooltip",
  title: "Tooltip",
  category: "UI",
  description: "Dica contextual exibida no hover e no foco do teclado.",
  components: ["TooltipProvider", "Tooltip", "TooltipTrigger", "TooltipContent"],
  keywords: ["dica", "hint", "balão", "ajuda"],
  sections: [
    {
      id: "basico",
      title: "Básico",
      props: ["Tooltip", "TooltipTrigger", "TooltipContent"],
      render: () => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger render={<Button variant="outline" />}>Passe o mouse</TooltipTrigger>
            <TooltipContent>Salvar alterações no rascunho</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    },
    {
      id: "lados",
      title: "Lados",
      props: ['side="top"', 'side="right"', 'side="bottom"', 'side="left"'],
      render: () => (
        <TooltipProvider>
          <DemoRow className="justify-center py-10">
            {(["top", "right", "bottom", "left"] as const).map((side) => (
              <Tooltip key={side}>
                <TooltipTrigger render={<Button variant="outline" />}>{side}</TooltipTrigger>
                <TooltipContent side={side}>Dica em {side}</TooltipContent>
              </Tooltip>
            ))}
          </DemoRow>
        </TooltipProvider>
      ),
    },
    {
      id: "alinhamento",
      title: "Alinhamento e deslocamento",
      props: ['align="start"', 'align="end"', "sideOffset={12}", "alignOffset"],
      render: () => (
        <TooltipProvider>
          <DemoRow className="py-6">
            {(["start", "center", "end"] as const).map((align) => (
              <Tooltip key={align}>
                <TooltipTrigger render={<Button variant="outline" />}>{align}</TooltipTrigger>
                <TooltipContent align={align} sideOffset={12}>
                  align={align}
                </TooltipContent>
              </Tooltip>
            ))}
          </DemoRow>
        </TooltipProvider>
      ),
    },
    {
      id: "icones",
      title: "Botões de ícone",
      description: "Botões só com ícone precisam de `aria-label`; o tooltip complementa para quem enxerga.",
      props: ["aria-label", "TooltipTrigger render"],
      render: () => (
        <TooltipProvider>
          <DemoRow>
            {[
              { Icon: SaveIcon, label: "Salvar" },
              { Icon: Trash2Icon, label: "Excluir" },
              { Icon: InfoIcon, label: "Mais informações" },
            ].map(({ Icon, label }) => (
              <Tooltip key={label}>
                <TooltipTrigger render={<Button variant="outline" size="icon" aria-label={label} />}>
                  <Icon aria-hidden />
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
              </Tooltip>
            ))}
          </DemoRow>
        </TooltipProvider>
      ),
    },
    {
      id: "atraso",
      title: "Atraso de abertura",
      props: ["TooltipProvider delay={800}", "TooltipProvider delay={0}"],
      render: () => (
        <DemoRow>
          {[0, 800].map((delay) => (
            <TooltipProvider key={delay} delay={delay}>
              <Tooltip>
                <TooltipTrigger render={<Button variant="outline" />}>delay {delay}ms</TooltipTrigger>
                <TooltipContent>Abre após {delay}ms</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ))}
        </DemoRow>
      ),
    },
    {
      id: "desabilitado",
      title: "Em elemento desabilitado",
      description: "Botões `disabled` não recebem foco; envolva em um `span` focável para explicar o motivo.",
      props: ["tabIndex={0}", "disabled"],
      render: () => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger render={<span tabIndex={0} className="inline-block w-fit" />}>
              <Button disabled className="pointer-events-none">
                Enviar pedido
              </Button>
            </TooltipTrigger>
            <TooltipContent>Preencha o endereço de entrega para enviar</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    },
  ],
});
