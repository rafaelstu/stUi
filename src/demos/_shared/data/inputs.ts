import { useCallback, useEffect, useState } from "react";

/** Dados de exemplo (pt-BR) compartilhados pelas demos de inputs. */
export const ESTADOS = [
  { value: "AC", label: "Acre" },
  { value: "AL", label: "Alagoas" },
  { value: "AM", label: "Amazonas" },
  { value: "BA", label: "Bahia" },
  { value: "CE", label: "Ceará" },
  { value: "DF", label: "Distrito Federal" },
  { value: "ES", label: "Espírito Santo" },
  { value: "GO", label: "Goiás" },
  { value: "MG", label: "Minas Gerais" },
  { value: "PR", label: "Paraná" },
  { value: "RJ", label: "Rio de Janeiro" },
  { value: "RS", label: "Rio Grande do Sul" },
  { value: "SC", label: "Santa Catarina" },
  { value: "SP", label: "São Paulo" },
];

export const FRUTAS = ["Abacaxi", "Banana", "Caju", "Goiaba", "Laranja", "Manga", "Maracujá", "Uva"];

/** Gera N itens sintéticos para listas grandes/virtualizadas. */
export function gerarItens(total: number) {
  return Array.from({ length: total }, (_, i) => ({
    value: i + 1,
    label: `Item ${String(i + 1).padStart(4, "0")}`,
  }));
}

const NOMES = [
  "Ana", "Bruno", "Carla", "Diego", "Eduarda", "Felipe", "Giovana", "Heitor", "Isabela", "João",
];
const SOBRENOMES = ["Silva", "Souza", "Oliveira", "Santos", "Lima", "Pereira", "Costa", "Almeida"];

/** "Banco de dados" remoto simulado: 240 pessoas. */
export const PESSOAS = Array.from({ length: 240 }, (_, i) => ({
  value: i + 1,
  label: `${NOMES[i % NOMES.length]} ${SOBRENOMES[(i * 3) % SOBRENOMES.length]} #${i + 1}`,
}));

const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Busca paginada assíncrona (300 ms de latência). */
export function buscarPessoas(search: string, page: number, pageSize = 20) {
  return new Promise<{ items: typeof PESSOAS; hasNext: boolean }>((resolve) => {
    setTimeout(() => {
      const q = norm(search);
      const all = q ? PESSOAS.filter((p) => norm(p.label).includes(q)) : PESSOAS;
      const items = all.slice(page * pageSize, (page + 1) * pageSize);
      resolve({ items, hasNext: (page + 1) * pageSize < all.length });
    }, 300);
  });
}

/** Hook de paginação infinita simulada (busca + próxima página). */
export function usePessoasInfinitas() {
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<typeof PESSOAS>([]);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    let cancelled = false;
    buscarPessoas(search, 0).then((r) => {
      if (cancelled) return;
      setItems(r.items);
      setPage(0);
      setHasNext(r.hasNext);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [search]);

  const loadMore = useCallback(() => {
    if (fetching || !hasNext) return;
    setFetching(true);
    buscarPessoas(search, page + 1).then((r) => {
      setItems((prev) => [...prev, ...r.items]);
      setPage((p) => p + 1);
      setHasNext(r.hasNext);
      setFetching(false);
    });
  }, [fetching, hasNext, search, page]);

  // loading liga no evento que muda a busca, não no efeito (evita render em cascata).
  const changeSearch = useCallback((value: string) => {
    setLoading(true);
    setSearch(value);
  }, []);

  return { items, loading, fetching, hasNext, loadMore, setSearch: changeSearch };
}
