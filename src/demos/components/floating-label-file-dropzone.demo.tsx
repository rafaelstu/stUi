import { useState } from "react";
import { FloatingLabelFileDropzone } from "@/components/inputs/floating-label-file-dropzone";
import { DemoGrid, DemoValue, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

function Basico() {
  const [file, setFile] = useState<File | null>(null);
  return (
    <div className="flex max-w-md flex-col gap-3">
      <FloatingLabelFileDropzone id="dz-basico" label="Documento" value={file} onChange={setFile} />
      <DemoValue value={file ? `${file.name} (${file.size} B)` : "nenhum"} />
    </div>
  );
}

function Restrito() {
  const [file, setFile] = useState<File | null>(null);
  const { log, view } = useDemoLog();
  return (
    <div className="flex max-w-md flex-col gap-3">
      <FloatingLabelFileDropzone
        id="dz-restrito"
        label="Comprovante (PDF)"
        accept=".pdf,image/*"
        maxSize={2 * 1024 * 1024}
        helperText="PDF ou imagem, até 2 MB."
        value={file}
        onChange={setFile}
        onReject={(r) => log(r.message)}
      />
      {view}
    </div>
  );
}

export default defineDemo({
  id: "floating-label-file-dropzone",
  title: "FloatingLabelFileDropzone",
  category: "Inputs",
  description: "Seleção de arquivo por clique, teclado ou arrastar e soltar, com validação de tipo e tamanho.",
  components: ["FloatingLabelFileDropzone"],
  keywords: ["arquivo", "upload", "drag and drop", "anexo", "file"],
  sections: [
    { id: "basico", title: "Básico", props: ["value", "onChange", "label"], render: () => <Basico /> },
    { id: "validacao", title: "Tipo e tamanho", props: ["accept", "maxSize", "onReject", "helperText"], description: "Arquivos recusados mostram erro e disparam onReject.", render: () => <Restrito /> },
    {
      id: "estados",
      title: "Estados",
      props: ["required", "disabled", "clearable={false}", "alwaysFloatingLabel", "error"],
      render: () => (
        <DemoGrid cols={2}>
          <FloatingLabelFileDropzone id="dz-req" label="Obrigatório" required value={null} onChange={() => {}} />
          <FloatingLabelFileDropzone id="dz-dis" label="Desabilitado" disabled value={null} onChange={() => {}} />
          <FloatingLabelFileDropzone id="dz-err" label="Com erro" error="Anexo obrigatório." value={null} onChange={() => {}} />
          <FloatingLabelFileDropzone id="dz-float" label="Sempre flutuante" alwaysFloatingLabel placeholder="Solte o arquivo aqui" value={null} onChange={() => {}} />
        </DemoGrid>
      ),
    },
    {
      id: "sem-limpar",
      title: "Sem botão de remover",
      props: ["clearable={false}"],
      render: () => <div className="max-w-md"><FloatingLabelFileDropzone id="dz-nc" label="Fixo" clearable={false} value={new File(["x"], "contrato.pdf", { type: "application/pdf" })} onChange={() => {}} /></div>,
    },
  ],
});
