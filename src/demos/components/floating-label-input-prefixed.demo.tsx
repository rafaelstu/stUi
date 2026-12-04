import { useState } from "react";
import { FloatingLabelInputPrefixed, type PrefixOptionValue } from "@/components/inputs/floating-label-input-prefixed";
import { DemoGrid, DemoValue } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

const DDI = [
  { value: "+55", label: "+55" },
  { value: "+351", label: "+351" },
  { value: "+1", label: "+1" },
  { value: "+54", label: "+54", disabled: true },
];

function Controlado() {
  const [prefix, setPrefix] = useState<PrefixOptionValue | null>("+55");
  const [v, setV] = useState("");
  return (
    <div className="flex max-w-md flex-col gap-3">
      <FloatingLabelInputPrefixed
        label="Telefone"
        mode="numeric"
        prefixOptions={DDI}
        prefixValue={prefix}
        onPrefixChange={setPrefix}
        prefixAriaLabel="Código do país"
        value={v}
        onChange={(e) => setV(e.target.value)}
      />
      <DemoValue label="Prefixo" value={String(prefix)} />
      <DemoValue label="Número" value={v} />
    </div>
  );
}

export default defineDemo({
  id: "floating-label-input-prefixed",
  title: "FloatingLabelInputPrefixed",
  category: "Inputs",
  description: "Campo de texto com seletor de prefixo (DDI, moeda, unidade) acoplado à esquerda.",
  components: ["FloatingLabelInputPrefixed"],
  keywords: ["prefixo", "telefone", "ddi", "moeda", "select", "input"],
  sections: [
    {
      id: "basico",
      title: "Básico",
      props: ["prefixOptions", "prefixDefaultValue", "prefixAriaLabel"],
      render: () => (
        <div className="max-w-md">
          <FloatingLabelInputPrefixed label="Telefone" mode="numeric" prefixOptions={DDI} prefixDefaultValue="+55" prefixAriaLabel="Código do país" />
        </div>
      ),
    },
    { id: "controlado", title: "Prefixo controlado", props: ["prefixValue", "onPrefixChange"], render: () => <Controlado /> },
    {
      id: "strings",
      title: "Opções como string",
      props: ["prefixOptions"],
      render: () => (
        <div className="max-w-md">
          <FloatingLabelInputPrefixed label="Valor" mode="numeric" prefixOptions={["R$", "US$", "€"]} prefixDefaultValue="R$" prefixAriaLabel="Moeda" />
        </div>
      ),
    },
    {
      id: "largura",
      title: "Largura e placeholder do prefixo",
      props: ["prefixWidthClassName", "prefixPlaceholder"],
      render: () => (
        <div className="max-w-md">
          <FloatingLabelInputPrefixed label="Peso" mode="numeric" prefixOptions={["kg", "g", "t"]} prefixWidthClassName="w-32" prefixPlaceholder="Unid." prefixAriaLabel="Unidade" />
        </div>
      ),
    },
    {
      id: "estados",
      title: "Estados",
      props: ["required", "disabled", "prefixDisabled"],
      render: () => (
        <DemoGrid cols={2}>
          <FloatingLabelInputPrefixed label="Obrigatório" required prefixOptions={DDI} prefixDefaultValue="+55" prefixAriaLabel="Código do país" />
          <FloatingLabelInputPrefixed label="Desabilitado" disabled prefixOptions={DDI} prefixDefaultValue="+55" prefixAriaLabel="Código do país" />
          <FloatingLabelInputPrefixed label="Prefixo travado" prefixDisabled prefixOptions={DDI} prefixDefaultValue="+55" prefixAriaLabel="Código do país" />
        </DemoGrid>
      ),
    },
    {
      id: "mensagens",
      title: "Erro e ajuda",
      props: ["error", "helperText"],
      render: () => (
        <DemoGrid cols={2}>
          <FloatingLabelInputPrefixed label="Celular" helperText="Com DDD." prefixOptions={DDI} prefixDefaultValue="+55" prefixAriaLabel="Código do país" />
          <FloatingLabelInputPrefixed label="Celular" error="Número inválido." prefixOptions={DDI} prefixDefaultValue="+55" prefixAriaLabel="Código do país" />
        </DemoGrid>
      ),
    },
  ],
});
