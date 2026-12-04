import { useState } from "react";
import { FloatingLabelMultiSelect, type MultiSelectOption } from "@/components/inputs/floating-label-multi-select";
import { DemoGrid, DemoValue, useDemoLog } from "../_shared/demo-kit";
import { ESTADOS, FRUTAS, gerarItens } from "../_shared/data/inputs";
import { defineDemo } from "../_shared/types";

function Controlado() {
  const [v, setV] = useState<(string | number)[]>(["SP", "RJ"]);
  return (
    <div className="flex max-w-md flex-col gap-3">
      <FloatingLabelMultiSelect label="Estados" options={ESTADOS} value={v} onChange={setV} />
      <DemoValue value={JSON.stringify(v)} />
    </div>
  );
}

function Objeto() {
  const [v, setV] = useState<MultiSelectOption[]>([]);
  return (
    <div className="flex max-w-md flex-col gap-3">
      <FloatingLabelMultiSelect label="Estados" options={ESTADOS} returnObject value={v} onChange={setV} />
      <DemoValue value={JSON.stringify(v)} />
    </div>
  );
}

function Limite() {
  const { log, view } = useDemoLog();
  const [v, setV] = useState<(string | number)[]>([]);
  return (
    <div className="flex max-w-md flex-col gap-3">
      <FloatingLabelMultiSelect label="Até 3 frutas" options={FRUTAS} value={v} onChange={setV} maxSelected={3} onMaxSelected={(n) => log(`Limite de ${n} atingido`)} showSelectAllButtons />
      {view}
    </div>
  );
}

export default defineDemo({
  id: "floating-label-multi-select",
  title: "FloatingLabelMultiSelect",
  category: "Inputs",
  description: "Seleção múltipla com busca, chips removíveis, limite, selecionar todos e virtualização.",
  components: ["FloatingLabelMultiSelect"],
  keywords: ["multi select", "seleção múltipla", "chips", "tags", "combobox"],
  sections: [
    { id: "basico", title: "Básico", props: ["options", "label"], render: () => <div className="max-w-md"><FloatingLabelMultiSelect label="Frutas" options={FRUTAS} /></div> },
    { id: "controlado", title: "Controlado", props: ["value", "onChange"], render: () => <Controlado /> },
    { id: "objeto", title: "Retornar objetos", props: ["returnObject"], render: () => <Objeto /> },
    { id: "limite", title: "Limite e selecionar todos", props: ["maxSelected", "onMaxSelected", "showSelectAllButtons"], render: () => <Limite /> },
    { id: "badges", title: "Chips visíveis", props: ["maxVisibleBadges"], render: () => <DemoGrid cols={2}><FloatingLabelMultiSelect label="Só contador" options={FRUTAS} defaultValue={undefined} value={["Banana", "Caju", "Uva"]} maxVisibleBadges={0} /><FloatingLabelMultiSelect label="Três chips" options={FRUTAS} value={["Banana", "Caju", "Uva", "Manga"]} maxVisibleBadges={3} /></DemoGrid> },
    { id: "render", title: "Renderização customizada", props: ["renderOption", "renderBadge"], render: () => <div className="max-w-md"><FloatingLabelMultiSelect label="Estados" options={ESTADOS} value={["SP"]} renderOption={(o, s) => <span>{s.selected ? "✓ " : ""}{o.value} — {o.label}</span>} renderBadge={(o, rm) => <button type="button" className="rounded bg-muted px-2 text-xs" onClick={rm}>{String(o.value)} ×</button>} /></div> },
    { id: "virtualizado", title: "Lista virtualizada", props: ["virtualized", "itemHeight"], render: () => <div className="max-w-md"><FloatingLabelMultiSelect label="Itens" options={gerarItens(5000)} virtualized /></div> },
    { id: "vazio-carregando", title: "Vazio e carregando", props: ["emptyMessage", "isLoading", "loadingMessage"], render: () => <DemoGrid cols={2}><FloatingLabelMultiSelect label="Vazio" options={[]} emptyMessage="Nada encontrado." /><FloatingLabelMultiSelect label="Carregando" options={[]} isLoading /></DemoGrid> },
    { id: "estados", title: "Estados", props: ["required", "disabled", "error", "helperText"], render: () => <DemoGrid cols={2}><FloatingLabelMultiSelect label="Obrigatório" options={FRUTAS} required helperText="Escolha ao menos uma." /><FloatingLabelMultiSelect label="Desabilitado" options={FRUTAS} disabled value={["Banana"]} /><FloatingLabelMultiSelect label="Erro" options={FRUTAS} error="Seleção obrigatória." /></DemoGrid> },
  ],
});
