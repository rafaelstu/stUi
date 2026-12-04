import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DemoGrid, DemoItem, DemoValue } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

const LIMITE = 120;

function TextareaContador() {
  const [texto, setTexto] = useState("");
  return (
    <div className="flex max-w-md flex-col gap-2">
      <Label htmlFor="ta-obs">Observações</Label>
      <Textarea
        id="ta-obs"
        value={texto}
        maxLength={LIMITE}
        onChange={(e) => setTexto(e.target.value)}
        aria-describedby="ta-obs-cont"
        placeholder="Descreva a ocorrência"
      />
      <p id="ta-obs-cont" className="text-xs text-muted-foreground">
        {texto.length}/{LIMITE} caracteres
      </p>
      <DemoValue value={texto} />
    </div>
  );
}

export default defineDemo({
  id: "textarea",
  title: "Textarea",
  category: "UI",
  description: "Área de texto multilinha que cresce com o conteúdo (field-sizing).",
  components: ["Textarea"],
  keywords: ["multilinha", "texto longo", "comentário", "observação"],
  sections: [
    {
      id: "basico",
      title: "Com rótulo",
      props: ["Label htmlFor", "placeholder"],
      render: () => (
        <div className="flex max-w-md flex-col gap-2">
          <Label htmlFor="ta-msg">Mensagem</Label>
          <Textarea id="ta-msg" placeholder="Escreva sua mensagem" />
        </div>
      ),
    },
    {
      id: "estados",
      title: "Estados",
      props: ["disabled", "readOnly", "aria-invalid"],
      render: () => (
        <DemoGrid cols={3}>
          <DemoItem label="disabled">
            <Textarea disabled defaultValue="Indisponível" aria-label="Desabilitado" />
          </DemoItem>
          <DemoItem label="readOnly">
            <Textarea readOnly defaultValue="Somente leitura" aria-label="Somente leitura" />
          </DemoItem>
          <DemoItem label="aria-invalid">
            <Textarea aria-invalid defaultValue="Texto inválido" aria-label="Inválido" />
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "linhas",
      title: "Linhas iniciais",
      props: ["rows={2}", "rows={6}"],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="rows=2"><Textarea rows={2} aria-label="Duas linhas" /></DemoItem>
          <DemoItem label="rows=6"><Textarea rows={6} aria-label="Seis linhas" /></DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "contador",
      title: "Controlado com contador",
      props: ["value", "onChange", "maxLength", "aria-describedby"],
      render: () => <TextareaContador />,
    },
    {
      id: "crescimento",
      title: "Cresce com o conteúdo",
      props: ["className"],
      render: () => (
        <Textarea
          aria-label="Texto longo"
          className="max-w-md"
          defaultValue={"Linha 1\nLinha 2\nLinha 3\nLinha 4\nLinha 5"}
        />
      ),
    },
  ],
});
