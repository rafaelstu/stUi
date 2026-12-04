import { useMemo, useState } from "react";
import { FloatingLabelAutocomplete, type AutocompleteValue } from "@/components/inputs/floating-label-autocomplete";
import { DemoGrid, DemoValue } from "../_shared/demo-kit";
import { ESTADOS, FRUTAS, gerarItens } from "../_shared/data/inputs";
import { defineDemo } from "../_shared/types";

function Controlado({ returnObject = false }: { returnObject?: boolean }) {
  const [v, setV] = useState<AutocompleteValue>(null);
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <FloatingLabelAutocomplete label="Estado" options={ESTADOS} value={v} onChange={setV} returnObject={returnObject} />
      <DemoValue value={JSON.stringify(v)} />
    </div>
  );
}

function Livre() {
  const [v, setV] = useState<AutocompleteValue>("");
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <FloatingLabelAutocomplete label="Fruta favorita" options={FRUTAS} value={v} onChange={setV} allowCustomValue />
      <DemoValue value={JSON.stringify(v)} />
    </div>
  );
}

function Assincrono() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [v, setV] = useState<AutocompleteValue>(null);
  const opts = useMemo(() => ESTADOS.filter((e) => e.label.toLowerCase().includes(q.toLowerCase())), [q]);
  return (
    <div className="max-w-sm">
      <FloatingLabelAutocomplete
        label="Estado (busca remota)"
        options={opts}
        isLoading={loading}
        value={v}
        onChange={setV}
        customFilter={(_q, o) => o}
        onSearchChange={(s) => {
          setLoading(true);
          setTimeout(() => {
            setQ(s);
            setLoading(false);
          }, 400);
        }}
      />
    </div>
  );
}

export default defineDemo({
  id: "floating-label-autocomplete",
  title: "FloatingLabelAutocomplete",
  category: "Inputs",
  description: "Autocomplete (combobox) com filtro local, valor livre, virtualização e estados de carregamento.",
  components: ["FloatingLabelAutocomplete"],
  keywords: ["autocomplete", "combobox", "select", "busca", "typeahead"],
  sections: [
    { id: "basico", title: "Básico", props: ["options", "label"], render: () => <div className="max-w-sm"><FloatingLabelAutocomplete label="Estado" options={ESTADOS} /></div> },
    { id: "controlado", title: "Controlado", props: ["value", "onChange"], render: () => <Controlado /> },
    { id: "objeto", title: "Retornar objeto", props: ["returnObject"], render: () => <Controlado returnObject /> },
    { id: "livre", title: "Valor livre", props: ["allowCustomValue", "preserveInputOnBlur"], render: () => <Livre /> },
    { id: "assincrono", title: "Busca assíncrona", props: ["isLoading", "onSearchChange", "customFilter", "loadingMessage"], render: () => <Assincrono /> },
    { id: "vazio", title: "Mensagem de vazio", props: ["emptyMessage"], render: () => <div className="max-w-sm"><FloatingLabelAutocomplete label="Sem opções" options={[]} emptyMessage="Nada por aqui." /></div> },
    { id: "virtualizado", title: "Lista grande virtualizada", props: ["virtualized", "itemHeight"], render: () => <div className="max-w-sm"><FloatingLabelAutocomplete label="Item" options={gerarItens(5000)} virtualized itemHeight={36} /></div> },
    { id: "mascara", title: "Máscara e maiúsculas", props: ["numeric", "uppercase", "customMask"], render: () => <DemoGrid cols={2}><FloatingLabelAutocomplete label="Código" options={[{ value: 1, label: "1001" }, { value: 2, label: "1002" }]} numeric allowCustomValue /><FloatingLabelAutocomplete label="Sigla" options={FRUTAS} uppercase /></DemoGrid> },
    { id: "dropdown", title: "Dropdown ajustado ao conteúdo", props: ["dropdownFitContent", "dropdownClassName"], render: () => <div className="max-w-xs"><FloatingLabelAutocomplete label="Estado" options={ESTADOS} dropdownFitContent /></div> },
    {
      id: "estados",
      title: "Estados",
      props: ["required", "disabled", "clearable={false}", "error", "helperText"],
      render: () => (
        <DemoGrid cols={2}>
          <FloatingLabelAutocomplete label="Obrigatório" options={ESTADOS} required helperText="Escolha um estado." />
          <FloatingLabelAutocomplete label="Desabilitado" options={ESTADOS} disabled value="SP" />
          <FloatingLabelAutocomplete label="Sem limpar" options={ESTADOS} clearable={false} value="RJ" />
          <FloatingLabelAutocomplete label="Com erro" options={ESTADOS} error="Estado inválido." />
        </DemoGrid>
      ),
    },
  ],
});
