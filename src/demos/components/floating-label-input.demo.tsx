import { useState } from "react";
import { Eye, Mail, Search } from "lucide-react";
import { FloatingLabelInput } from "@/components/inputs/floating-label-input";
import { DemoGrid, DemoItem, DemoValue, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

const maskCpf = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  return d
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
};

function Controlado() {
  const [v, setV] = useState("");
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <FloatingLabelInput label="Nome completo" value={v} onChange={(e) => setV(e.target.value)} uppercase={false} />
      <DemoValue value={v} />
    </div>
  );
}

function Mascara() {
  const [v, setV] = useState("");
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <FloatingLabelInput label="CPF" mask={maskCpf} mode="numeric" value={v} onChange={(e) => setV(e.target.value)} />
      <DemoValue label="Valor bruto" value={v} />
    </div>
  );
}

function Senha() {
  const [show, setShow] = useState(false);
  return (
    <div className="max-w-sm">
      <FloatingLabelInput
        label="Senha"
        type={show ? "text" : "password"}
        uppercase={false}
        icon={<Eye className="size-4" />}
        iconPosition="right"
        onIconClick={() => setShow((s) => !s)}
        iconAriaLabel={show ? "Ocultar senha" : "Mostrar senha"}
      />
    </div>
  );
}

function Enter() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <FloatingLabelInput label="Primeiro (Enter pula)" uppercase={false} onKeyDown={(e) => e.key === "Enter" && log("Enter")} />
      <FloatingLabelInput label="Segundo (jumpFocusOnEnter=false)" jumpFocusOnEnter={false} uppercase={false} />
      <FloatingLabelInput label="Terceiro" uppercase={false} />
      {view}
    </div>
  );
}

export default defineDemo({
  id: "floating-label-input",
  title: "FloatingLabelInput",
  category: "Inputs",
  description: "Campo de texto com rótulo flutuante, máscaras, ícone, mensagens de erro/ajuda e acessibilidade integrada.",
  components: ["FloatingLabelInput", "FloatingInput", "FloatingLabel"],
  keywords: ["input", "campo", "texto", "rótulo flutuante", "máscara", "formulário"],
  sections: [
    {
      id: "basico",
      title: "Básico",
      props: ["label", "defaultValue", "uppercase"],
      render: () => (
        <DemoGrid cols={2}>
          <FloatingLabelInput label="Nome" defaultValue="Maria" uppercase={false} />
          <FloatingLabelInput label="Cidade (maiúsculas por padrão)" />
        </DemoGrid>
      ),
    },
    {
      id: "controlado",
      title: "Controlado",
      props: ["value", "onChange"],
      render: () => <Controlado />,
    },
    {
      id: "modos",
      title: "Modos de entrada",
      props: ['mode="numeric"', 'mode="alpha"', 'mode="alphanumeric"'],
      keywords: ["numérico", "letras"],
      render: () => (
        <DemoGrid cols={3}>
          <FloatingLabelInput label="Somente números" mode="numeric" />
          <FloatingLabelInput label="Somente letras" mode="alpha" />
          <FloatingLabelInput label="Alfanumérico" mode="alphanumeric" />
        </DemoGrid>
      ),
    },
    {
      id: "mascara",
      title: "Máscara",
      props: ["mask", 'mode="numeric"'],
      keywords: ["cpf", "formatação"],
      render: () => <Mascara />,
    },
    {
      id: "transform",
      title: "Transformação",
      props: ["transform", "uppercase={false}"],
      render: () => (
        <div className="max-w-sm">
          <FloatingLabelInput label="E-mail (minúsculas)" type="email" uppercase={false} transform={(v) => v.toLowerCase()} />
        </div>
      ),
    },
    {
      id: "icones",
      title: "Ícones",
      props: ["icon", 'iconPosition="left" | "right"'],
      render: () => (
        <DemoGrid cols={2}>
          <FloatingLabelInput label="Buscar" uppercase={false} icon={<Search className="size-4" />} />
          <FloatingLabelInput label="E-mail" uppercase={false} icon={<Mail className="size-4" />} iconPosition="right" />
        </DemoGrid>
      ),
    },
    {
      id: "icone-acao",
      title: "Ícone como botão",
      props: ["onIconClick", "iconAriaLabel"],
      description: "O ícone vira botão focável com nome acessível.",
      render: () => <Senha />,
    },
    {
      id: "estados",
      title: "Estados",
      props: ["required", "disabled", "readOnly", "alwaysFloatingLabel", "placeholder"],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="Obrigatório">
            <FloatingLabelInput label="Nome" required uppercase={false} />
          </DemoItem>
          <DemoItem label="Desabilitado">
            <FloatingLabelInput label="Nome" disabled defaultValue="Maria" uppercase={false} />
          </DemoItem>
          <DemoItem label="Somente leitura">
            <FloatingLabelInput label="Código" readOnly defaultValue="ABC-123" />
          </DemoItem>
          <DemoItem label="Rótulo sempre flutuante">
            <FloatingLabelInput label="Telefone" alwaysFloatingLabel placeholder="(11) 90000-0000" />
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "mensagens",
      title: "Erro e texto de ajuda",
      props: ["error", "helperText"],
      description: "Vinculados por aria-describedby; erro marca aria-invalid.",
      render: () => (
        <DemoGrid cols={2}>
          <FloatingLabelInput label="Usuário" helperText="Mínimo de 3 caracteres." uppercase={false} />
          <FloatingLabelInput label="E-mail" error="Informe um e-mail válido." defaultValue="maria@" uppercase={false} />
        </DemoGrid>
      ),
    },
    {
      id: "enter",
      title: "Enter move o foco",
      props: ["jumpFocusOnEnter"],
      render: () => <Enter />,
    },
  ],
});
