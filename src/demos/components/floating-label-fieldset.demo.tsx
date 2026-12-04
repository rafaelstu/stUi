import { FloatingLabelFieldset } from "@/components/inputs/floating-label-fieldset";
import { FloatingLabelInput } from "@/components/inputs/floating-label-input";
import { DemoGrid } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

const campos = (
  <div className="grid gap-2 sm:grid-cols-2">
    <FloatingLabelInput label="Rua" uppercase={false} />
    <FloatingLabelInput label="Número" mode="numeric" />
  </div>
);

export default defineDemo({
  id: "floating-label-fieldset",
  title: "FloatingLabelFieldset",
  category: "Inputs",
  description: "Agrupador de campos (fieldset) com legenda entalhada na borda.",
  components: ["FloatingLabelFieldset"],
  keywords: ["fieldset", "grupo", "legend", "agrupar campos"],
  sections: [
    { id: "basico", title: "Básico", props: ["label"], render: () => <FloatingLabelFieldset label="Endereço">{campos}</FloatingLabelFieldset> },
    { id: "obrigatorio", title: "Obrigatório", props: ["required"], render: () => <FloatingLabelFieldset label="Endereço" required>{campos}</FloatingLabelFieldset> },
    {
      id: "mensagens",
      title: "Erro e ajuda",
      props: ["error", "helperText"],
      render: () => (
        <DemoGrid cols={2}>
          <FloatingLabelFieldset label="Contato" helperText="Preencha ao menos um.">{campos}</FloatingLabelFieldset>
          <FloatingLabelFieldset label="Contato" error="Preencha ao menos um campo.">{campos}</FloatingLabelFieldset>
        </DemoGrid>
      ),
    },
    { id: "desabilitado", title: "Desabilitado", props: ["disabled"], description: "Desabilita todos os controles internos.", render: () => <FloatingLabelFieldset label="Endereço" disabled>{campos}</FloatingLabelFieldset> },
    { id: "classe", title: "Classes customizadas", props: ["className", "labelClassName"], render: () => <FloatingLabelFieldset label="Destaque" className="border-primary" labelClassName="font-semibold text-primary">{campos}</FloatingLabelFieldset> },
  ],
});
