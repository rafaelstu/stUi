import { useState } from "react";
import { FloatingLabelTextarea } from "@/components/inputs/floating-label-text-area";
import { DemoGrid, DemoValue } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

function Controlado() {
  const [v, setV] = useState("");
  return (
    <div className="flex max-w-lg flex-col gap-3">
      <FloatingLabelTextarea label="Observações" value={v} onChange={(e) => setV(e.target.value)} maxLength={200} helperText={`${v.length}/200 caracteres`} />
      <DemoValue value={v} />
    </div>
  );
}

export default defineDemo({
  id: "floating-label-text-area",
  title: "FloatingLabelTextarea",
  category: "Inputs",
  description: "Área de texto multilinha com rótulo flutuante, auto-resize e mensagens acessíveis.",
  components: ["FloatingLabelTextarea"],
  keywords: ["textarea", "texto longo", "multilinha", "observações"],
  sections: [
    { id: "basico", title: "Básico", props: ["label", "rows"], render: () => <div className="max-w-lg"><FloatingLabelTextarea label="Descrição" rows={4} /></div> },
    { id: "controlado", title: "Controlado", props: ["value", "onChange", "maxLength", "helperText"], render: () => <Controlado /> },
    { id: "auto-resize", title: "Auto-resize", props: ["autoResize", "rows"], description: "Cresce conforme o conteúdo.", render: () => <div className="max-w-lg"><FloatingLabelTextarea label="Comentário" autoResize rows={2} defaultValue={"Linha 1\nLinha 2\nLinha 3\nLinha 4"} /></div> },
    { id: "uppercase", title: "Maiúsculas", props: ["uppercase"], render: () => <div className="max-w-lg"><FloatingLabelTextarea label="Endereço" uppercase /></div> },
    {
      id: "estados",
      title: "Estados",
      props: ["required", "disabled", "readOnly", "alwaysFloatingLabel", "placeholder"],
      render: () => (
        <DemoGrid cols={2}>
          <FloatingLabelTextarea label="Obrigatório" required />
          <FloatingLabelTextarea label="Desabilitado" disabled defaultValue="Texto fixo" />
          <FloatingLabelTextarea label="Somente leitura" readOnly defaultValue="Não editável" />
          <FloatingLabelTextarea label="Sempre flutuante" alwaysFloatingLabel placeholder="Digite aqui..." />
        </DemoGrid>
      ),
    },
    {
      id: "mensagens",
      title: "Erro e ajuda",
      props: ["error", "helperText"],
      render: () => (
        <DemoGrid cols={2}>
          <FloatingLabelTextarea label="Justificativa" helperText="Explique o motivo." />
          <FloatingLabelTextarea label="Justificativa" error="Campo obrigatório." />
        </DemoGrid>
      ),
    },
  ],
});
