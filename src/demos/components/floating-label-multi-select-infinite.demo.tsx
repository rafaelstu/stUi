import { useState } from "react";
import { FloatingLabelMultiSelectInfinite } from "@/components/inputs/floating-label-multi-select-infinite";
import type { MultiSelectOption } from "@/components/inputs/floating-label-multi-select";
import { DemoGrid, DemoValue } from "../_shared/demo-kit";
import { usePessoasInfinitas } from "../_shared/data/inputs";
import { defineDemo } from "../_shared/types";

function Remoto({ limite }: { limite?: number }) {
  const p = usePessoasInfinitas();
  const [v, setV] = useState<(string | number)[]>([]);
  return (
    <div className="flex max-w-md flex-col gap-3">
      <FloatingLabelMultiSelectInfinite
        label="Pessoas"
        options={p.items}
        value={v}
        onChange={setV}
        isLoading={p.loading}
        isFetchingNextPage={p.fetching}
        hasNextPage={p.hasNext}
        onLoadMore={p.loadMore}
        onSearchChange={p.setSearch}
        maxSelected={limite}
        showSelectAllButtons={limite === undefined ? false : undefined}
      />
      <DemoValue value={JSON.stringify(v)} />
    </div>
  );
}

function Objetos() {
  const p = usePessoasInfinitas();
  const [v, setV] = useState<MultiSelectOption[]>([{ value: 7, label: "Pré-selecionada #7" }]);
  return (
    <div className="flex max-w-md flex-col gap-3">
      <FloatingLabelMultiSelectInfinite label="Pessoas" returnObject options={p.items} value={v} onChange={setV} isLoading={p.loading} isFetchingNextPage={p.fetching} hasNextPage={p.hasNext} onLoadMore={p.loadMore} onSearchChange={p.setSearch} />
      <DemoValue value={JSON.stringify(v)} />
    </div>
  );
}

export default defineDemo({
  id: "floating-label-multi-select-infinite",
  title: "FloatingLabelMultiSelectInfinite",
  category: "Inputs",
  description: "Seleção múltipla com paginação infinita e busca remota; mantém rótulos já selecionados entre páginas.",
  components: ["FloatingLabelMultiSelectInfinite"],
  keywords: ["multi select", "infinito", "paginação", "assíncrono", "chips", "scroll infinito"],
  sections: [
    { id: "assincrono", title: "Paginação infinita assíncrona", props: ["onLoadMore", "hasNextPage", "isFetchingNextPage", "isLoading", "onSearchChange"], description: "240 registros simulados, 20 por página.", render: () => <Remoto /> },
    { id: "limite", title: "Limite de seleção", props: ["maxSelected", "onMaxSelected"], render: () => <Remoto limite={3} /> },
    { id: "objetos", title: "Retornar objetos e pré-seleção", props: ["returnObject", "selectedOptions"], render: () => <Objetos /> },
    { id: "local", title: "Opções locais com filtro", props: ["filterOptions"], render: () => <div className="max-w-md"><FloatingLabelMultiSelectInfinite label="Frutas" filterOptions options={["Abacaxi", "Banana", "Caju", "Goiaba", "Manga"]} /></div> },
    { id: "vazio-carregando", title: "Vazio e carregando", props: ["emptyMessage", "isLoading", "loadingMessage"], render: () => <DemoGrid cols={2}><FloatingLabelMultiSelectInfinite label="Vazio" options={[]} emptyMessage="Nada encontrado." /><FloatingLabelMultiSelectInfinite label="Carregando" options={[]} isLoading /></DemoGrid> },
    { id: "estados", title: "Estados", props: ["required", "disabled", "error", "helperText", "maxVisibleBadges"], render: () => <DemoGrid cols={2}><FloatingLabelMultiSelectInfinite label="Obrigatório" required options={["A", "B"]} helperText="Escolha ao menos um." /><FloatingLabelMultiSelectInfinite label="Desabilitado" disabled options={["A", "B"]} value={["A"]} /><FloatingLabelMultiSelectInfinite label="Erro" error="Seleção obrigatória." options={["A", "B"]} /><FloatingLabelMultiSelectInfinite label="Três chips" maxVisibleBadges={3} options={["A", "B", "C", "D"]} value={["A", "B", "C", "D"]} /></DemoGrid> },
  ],
});
