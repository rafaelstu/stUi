import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DemoGrid, DemoItem, DemoValue } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

function InputControlado() {
  const [valor, setValor] = useState("");
  return (
    <div className="flex max-w-sm flex-col gap-2">
      <Label htmlFor="in-ctrl">Cidade</Label>
      <Input id="in-ctrl" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="Ex.: Curitiba" />
      <DemoValue value={valor} />
    </div>
  );
}

function InputComErro() {
  const [email, setEmail] = useState("ana@empresa");
  const invalido = !/^\S+@\S+\.\S+$/.test(email);
  return (
    <div className="flex max-w-sm flex-col gap-2">
      <Label htmlFor="in-erro">E-mail</Label>
      <Input
        id="in-erro"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-invalid={invalido || undefined}
        aria-describedby="in-erro-msg"
      />
      <p id="in-erro-msg" role={invalido ? "alert" : undefined} className="min-h-4 text-xs text-destructive">
        {invalido ? "Informe um e-mail válido, como nome@empresa.com.br." : ""}
      </p>
    </div>
  );
}

export default defineDemo({
  id: "input",
  title: "Input e Label",
  category: "UI",
  description: "Campo de texto básico e rótulo associado, com estados de erro, desabilitado e tipos nativos.",
  components: ["Input", "Label"],
  keywords: ["campo", "texto", "formulário", "text field", "rótulo"],
  sections: [
    {
      id: "basico",
      title: "Com rótulo",
      props: ["Label htmlFor", "Input id", "placeholder"],
      render: () => (
        <div className="flex max-w-sm flex-col gap-2">
          <Label htmlFor="in-nome">Nome completo</Label>
          <Input id="in-nome" placeholder="Ex.: Ana Beatriz Souza" />
        </div>
      ),
    },
    {
      id: "tipos",
      title: "Tipos nativos",
      props: ['type="email"', 'type="password"', 'type="number"', 'type="date"', 'type="search"'],
      render: () => (
        <DemoGrid cols={3}>
          {(["email", "password", "number", "date", "search", "tel"] as const).map((type) => (
            <DemoItem key={type} label={`type="${type}"`}>
              <Input type={type} aria-label={`Campo ${type}`} />
            </DemoItem>
          ))}
        </DemoGrid>
      ),
    },
    {
      id: "estados",
      title: "Estados",
      props: ["disabled", "readOnly", "aria-invalid"],
      render: () => (
        <DemoGrid cols={3}>
          <DemoItem label="disabled">
            <Input disabled defaultValue="Indisponível" aria-label="Campo desabilitado" />
          </DemoItem>
          <DemoItem label="readOnly">
            <Input readOnly defaultValue="Somente leitura" aria-label="Campo somente leitura" />
          </DemoItem>
          <DemoItem label="aria-invalid">
            <Input aria-invalid defaultValue="valor inválido" aria-label="Campo inválido" />
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "erro",
      title: "Validação com mensagem",
      description: "`aria-invalid` + `aria-describedby` apontando para a mensagem.",
      props: ["aria-invalid", "aria-describedby"],
      render: () => <InputComErro />,
    },
    {
      id: "controlado",
      title: "Controlado",
      props: ["value", "onChange"],
      render: () => <InputControlado />,
    },
    {
      id: "arquivo",
      title: "Arquivo",
      props: ['type="file"'],
      render: () => (
        <div className="flex max-w-sm flex-col gap-2">
          <Label htmlFor="in-arq">Anexar comprovante</Label>
          <Input id="in-arq" type="file" />
        </div>
      ),
    },
    {
      id: "autocomplete",
      title: "Autocomplete",
      description: "Padrão `autoComplete=\"off\"`; habilite quando fizer sentido (WCAG 1.3.5).",
      props: ['autoComplete="email"', 'autoComplete="off"'],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label='autoComplete="email"'>
            <Input type="email" autoComplete="email" aria-label="E-mail com autocomplete" />
          </DemoItem>
          <DemoItem label="padrão (off)">
            <Input aria-label="Campo sem autocomplete" />
          </DemoItem>
        </DemoGrid>
      ),
    },
  ],
});
