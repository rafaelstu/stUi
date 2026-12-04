import { useState } from "react";
import { FloatingLabelAutocompleteInfinite } from "@/components/inputs/floating-label-autocomplete-infinite";
import { DemoGrid, DemoValue } from "../_shared/demo-kit";
import { usePessoasInfinitas } from "../_shared/data/inputs";
import { defineDemo } from "../_shared/types";

type V = string | number | Record<string, unknown> | null;

function Remoto({ returnObject = false, free = false }: { returnObject?: boolean; free?: boolean }) {
  const p = usePessoasInfinitas();
  const [v, setV] = useState<V>(null);
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <FloatingLabelAutocompleteInfinite
        label="Pessoa"
        options={p.items}
        value={v}
        onChange={setV}
        returnObject={returnObject}
        allowFreeText={free}
        isLoading={p.loading}
        isFetchingNextPage={p.fetching}
        hasNextPage={p.hasNext}
        onLoadMore={p.loadMore}
        onSearchChange={p.setSearch}
      />
      <DemoValue value={JSON.stringify(v)} />
      <DemoValue label="Carregados" value={String(p.items.length)} />
    </div>
  );
}

function Esc() {
  const p = usePessoasInfinitas();
  const [v, setV] = useState<V>(5);
  return (
    <div className="max-w-sm">
      <FloatingLabelAutocompleteInfinite label="Esc limpa direto" activeClearUseEsc options={p.items} value={v} onChange={setV} isLoading={p.loading} hasNextPage={p.hasNext} isFetchingNextPage={p.fetching} onLoadMore={p.loadMore} onSearchChange={p.setSearch} />
    </div>
  );
}

export default defineDemo({
  id: "floating-label-autocomplete-infinite",
  title: "FloatingLabelAutocompleteInfinite",
  category: "Inputs",
  description: "Autocomplete com paginação infinita e busca remota (carrega mais ao rolar a lista).",
  components: ["FloatingLabelAutocompleteInfinite"],
  keywords: ["autocomplete", "infinito", "paginação", "scroll infinito", "assíncrono", "combobox"],
  sections: [
    { id: "assincrono", title: "Paginação infinita assíncrona", props: ["onLoadMore", "hasNextPage", "isFetchingNextPage", "isLoading", "onSearchChange"], description: "240 registros simulados, 20 por página, 300 ms de latência.", render: () => <Remoto /> },
    { id: "objeto", title: "Retornar objeto", props: ["returnObject"], render: () => <Remoto returnObject /> },
    { id: "texto-livre", title: "Texto livre", props: ["allowFreeText"], render: () => <Remoto free /> },
    { id: "esc", title: "Esc limpa imediatamente", props: ["activeClearUseEsc"], description: "Padrão: 1º Esc fecha a lista, 2º limpa.", render: () => <Esc /> },
    { id: "local", title: "Opções locais com filtro", props: ["filterOptions", "options"], render: () => <div className="max-w-sm"><FloatingLabelAutocompleteInfinite label="Fruta" filterOptions options={["Abacaxi", "Banana", "Caju", "Goiaba", "Manga"]} /></div> },
    { id: "vazio", title: "Vazio e carregando", props: ["emptyMessage", "isLoading", "loadingMessage"], render: () => <DemoGrid cols={2}><FloatingLabelAutocompleteInfinite label="Vazio" options={[]} emptyMessage="Nenhum resultado." /><FloatingLabelAutocompleteInfinite label="Carregando" options={[]} isLoading loadingMessage="Buscando..." /></DemoGrid> },
    { id: "estados", title: "Estados", props: ["required", "disabled", "error", "helperText", "clearable={false}"], render: () => <DemoGrid cols={2}><FloatingLabelAutocompleteInfinite label="Obrigatório" required options={["A", "B"]} helperText="Selecione." /><FloatingLabelAutocompleteInfinite label="Desabilitado" disabled options={["A", "B"]} value="A" /><FloatingLabelAutocompleteInfinite label="Erro" error="Seleção inválida." options={["A", "B"]} /><FloatingLabelAutocompleteInfinite label="Sem limpar" clearable={false} options={["A", "B"]} value="A" /></DemoGrid> },
  ],
});
