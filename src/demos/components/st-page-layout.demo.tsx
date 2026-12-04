import { useRef, useState } from "react";
import { StPageLayout } from "@/layouts/st-page-layout";
import { Button } from "@/components/ui/button";
import { StTitle } from "@/components/st-title";
import { PARAGRAFOS } from "../_shared/data/ui-loaders-layouts";
import { defineDemo } from "../_shared/types";

const Conteudo = () => (
  <div className="space-y-3 p-4 text-sm">
    {[...PARAGRAFOS, ...PARAGRAFOS].map((texto, i) => (
      <p key={i}>{texto}</p>
    ))}
  </div>
);

const Cabecalho = () => (
  <div className="border-b bg-card p-3">
    <StTitle headingLevel={2} title="Relatório trimestral" description="Resumo executivo do 4º trimestre" />
  </div>
);

const Rodape = () => (
  <div className="flex justify-end gap-2 border-t bg-card p-3">
    <Button variant="outline">Cancelar</Button>
    <Button>Publicar</Button>
  </div>
);

function Moldura({ children }: { children: React.ReactNode }) {
  return <div className="h-80 overflow-hidden rounded-lg border">{children}</div>;
}

function ResetScroll() {
  const ref = useRef<HTMLDivElement>(null);
  const [aba, setAba] = useState(1);
  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline"
        className="w-fit"
        onClick={() => {
          setAba((a) => a + 1);
          if (ref.current) ref.current.scrollTop = 0;
        }}
      >
        Trocar de aba (aba atual: {aba})
      </Button>
      <Moldura>
        <StPageLayout contentRef={ref} contentLabel={`Conteúdo da aba ${aba}`} header={<Cabecalho />}>
          <Conteudo />
        </StPageLayout>
      </Moldura>
    </div>
  );
}

export default defineDemo({
  id: "st-page-layout",
  title: "StPageLayout",
  category: "Layouts",
  description: "Layout de página com header e footer opcionais, fixos ou rolando junto do conteúdo.",
  components: ["StPageLayout"],
  keywords: ["página", "header fixo", "footer fixo", "scroll", "rolagem", "layout"],
  sections: [
    {
      id: "ambos-fixos",
      title: "Header e footer fixos",
      props: ["header", "footer", "headerPinned", "footerPinned"],
      layout: "full",
      render: () => (
        <Moldura>
          <StPageLayout header={<Cabecalho />} footer={<Rodape />}>
            <Conteudo />
          </StPageLayout>
        </Moldura>
      ),
    },
    {
      id: "so-header",
      title: "Só o header fixo",
      props: ["footerPinned={false}"],
      layout: "full",
      render: () => (
        <Moldura>
          <StPageLayout header={<Cabecalho />} footer={<Rodape />} footerPinned={false}>
            <Conteudo />
          </StPageLayout>
        </Moldura>
      ),
    },
    {
      id: "so-footer",
      title: "Só o footer fixo",
      props: ["headerPinned={false}"],
      layout: "full",
      render: () => (
        <Moldura>
          <StPageLayout header={<Cabecalho />} footer={<Rodape />} headerPinned={false}>
            <Conteudo />
          </StPageLayout>
        </Moldura>
      ),
    },
    {
      id: "nada-fixo",
      title: "Tudo rola junto",
      props: ["headerPinned={false}", "footerPinned={false}"],
      layout: "full",
      render: () => (
        <Moldura>
          <StPageLayout header={<Cabecalho />} footer={<Rodape />} headerPinned={false} footerPinned={false}>
            <Conteudo />
          </StPageLayout>
        </Moldura>
      ),
    },
    {
      id: "so-conteudo",
      title: "Somente conteúdo",
      props: ["children"],
      layout: "full",
      render: () => (
        <Moldura>
          <StPageLayout>
            <Conteudo />
          </StPageLayout>
        </Moldura>
      ),
    },
    {
      id: "regiao-rolavel",
      title: "Região rolável acessível",
      description: "`contentLabel` torna a área de conteúdo uma região focável por Tab, rolável por teclado.",
      props: ["contentLabel"],
      layout: "full",
      render: () => (
        <Moldura>
          <StPageLayout contentLabel="Texto do relatório" header={<Cabecalho />}>
            <Conteudo />
          </StPageLayout>
        </Moldura>
      ),
    },
    {
      id: "contentref",
      title: "Resetar scroll via contentRef",
      props: ["contentRef"],
      render: () => <ResetScroll />,
    },
    {
      id: "classes",
      title: "Classes por área",
      props: ["className", "headerClassName", "contentClassName", "footerClassName"],
      layout: "full",
      render: () => (
        <Moldura>
          <StPageLayout
            header={<Cabecalho />}
            footer={<Rodape />}
            className="bg-muted/30"
            contentClassName="px-4 py-2"
            headerClassName="shadow-sm"
            footerClassName="shadow-sm"
          >
            <Conteudo />
          </StPageLayout>
        </Moldura>
      ),
    },
  ],
});
