import { CheckIcon, PlusIcon, UserIcon } from "lucide-react";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import { avatarDataUri, PESSOAS } from "../_shared/data/ui-loaders-layouts";
import { DemoItem, DemoRow } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

const SIZES = ["sm", "default", "lg"] as const;
const [ana, carlos, fernanda] = PESSOAS;

export default defineDemo({
  id: "avatar",
  title: "Avatar",
  category: "UI",
  description:
    "Foto de perfil com fallback de iniciais, indicador de status e agrupamento (Base UI Avatar).",
  components: ["StAvatar", "StAvatarImage", "StAvatarFallback", "StAvatarBadge", "StAvatarGroup", "StAvatarGroupCount"],
  keywords: ["foto", "perfil", "usuário", "iniciais", "pessoa"],
  sections: [
    {
      id: "basico",
      title: "Imagem com fallback",
      description:
        "A imagem precisa de `alt` com o nome da pessoa. O fallback (iniciais) aparece enquanto a imagem carrega ou se ela falhar.",
      props: ["src", "alt"],
      render: () => (
        <DemoRow>
          <Avatar>
            <AvatarImage src={avatarDataUri(ana)} alt={ana.nome} />
            <AvatarFallback>{ana.iniciais}</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarImage src="/imagem-inexistente.png" alt={carlos.nome} />
            <AvatarFallback>{carlos.iniciais}</AvatarFallback>
          </Avatar>
        </DemoRow>
      ),
    },
    {
      id: "tamanhos",
      title: "Tamanhos",
      props: SIZES.map((s) => `size="${s}"`),
      render: () => (
        <DemoRow>
          {SIZES.map((s) => (
            <DemoItem key={s} label={s}>
              <Avatar size={s}>
                <AvatarImage src={avatarDataUri(fernanda)} alt={fernanda.nome} />
                <AvatarFallback>{fernanda.iniciais}</AvatarFallback>
              </Avatar>
            </DemoItem>
          ))}
        </DemoRow>
      ),
    },
    {
      id: "fallback",
      title: "Somente fallback",
      description: "Sem imagem: iniciais ou um ícone decorativo (com `aria-hidden` e texto oculto).",
      props: ["AvatarFallback", "delay"],
      render: () => (
        <DemoRow>
          {PESSOAS.slice(0, 4).map((p) => (
            <Avatar key={p.id}>
              <AvatarFallback title={p.nome}>{p.iniciais}</AvatarFallback>
            </Avatar>
          ))}
          <Avatar>
            <AvatarFallback>
              <UserIcon className="size-4" aria-hidden />
              <span className="sr-only">Usuário anônimo</span>
            </AvatarFallback>
          </Avatar>
        </DemoRow>
      ),
    },
    {
      id: "status",
      title: "Indicador de status",
      description:
        "O `AvatarBadge` é só visual: informe o status também em texto (aqui, oculto via `sr-only` e no título).",
      props: ["AvatarBadge", "className"],
      render: () => (
        <DemoRow className="gap-6">
          {PESSOAS.slice(0, 4).map((p) => (
            <div key={p.id} className="flex items-center gap-2">
              <Avatar size="lg">
                <AvatarImage src={avatarDataUri(p)} alt={p.nome} />
                <AvatarFallback>{p.iniciais}</AvatarFallback>
                <AvatarBadge
                  className={p.online ? "bg-green-600" : "bg-muted-foreground"}
                  aria-hidden
                />
              </Avatar>
              <div className="text-sm">
                <div className="font-medium">{p.nome}</div>
                <div className="text-xs text-muted-foreground">
                  {p.online ? "Online" : "Offline"}
                </div>
              </div>
            </div>
          ))}
        </DemoRow>
      ),
    },
    {
      id: "badge-icone",
      title: "Badge com ícone",
      props: ["AvatarBadge"],
      render: () => (
        <DemoRow>
          {SIZES.map((s) => (
            <DemoItem key={s} label={s}>
              <Avatar size={s}>
                <AvatarImage src={avatarDataUri(ana)} alt={`${ana.nome} (verificada)`} />
                <AvatarFallback>{ana.iniciais}</AvatarFallback>
                <AvatarBadge aria-hidden>
                  <CheckIcon />
                </AvatarBadge>
              </Avatar>
            </DemoItem>
          ))}
        </DemoRow>
      ),
    },
    {
      id: "grupo",
      title: "Grupo de avatares",
      description: "Use uma lista (`role=\"list\"`) e um contador com texto acessível para os excedentes.",
      props: ["AvatarGroup", "AvatarGroupCount"],
      render: () => (
        <div className="flex flex-col gap-4">
          {SIZES.map((s) => (
            <DemoItem key={s} label={`size="${s}"`}>
              <AvatarGroup role="list" aria-label="Participantes do projeto">
                {PESSOAS.slice(0, 4).map((p) => (
                  <Avatar key={p.id} size={s} role="listitem">
                    <AvatarImage src={avatarDataUri(p)} alt={p.nome} />
                    <AvatarFallback>{p.iniciais}</AvatarFallback>
                  </Avatar>
                ))}
                <AvatarGroupCount role="listitem" aria-label="Mais 2 participantes">
                  +2
                </AvatarGroupCount>
              </AvatarGroup>
            </DemoItem>
          ))}
        </div>
      ),
    },
    {
      id: "grupo-acao",
      title: "Grupo com ação",
      description: "O contador pode virar um botão de convite (com rótulo acessível).",
      props: ["AvatarGroupCount"],
      render: () => (
        <AvatarGroup>
          {PESSOAS.slice(0, 3).map((p) => (
            <Avatar key={p.id}>
              <AvatarImage src={avatarDataUri(p)} alt={p.nome} />
              <AvatarFallback>{p.iniciais}</AvatarFallback>
            </Avatar>
          ))}
          <AvatarGroupCount>
            <button
              type="button"
              aria-label="Convidar pessoa"
              className="flex size-full items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <PlusIcon aria-hidden />
            </button>
          </AvatarGroupCount>
        </AvatarGroup>
      ),
    },
    {
      id: "lista",
      title: "Em uma lista de pessoas",
      props: ["size=\"sm\""],
      render: () => (
        <ul className="divide-y rounded-lg border">
          {PESSOAS.map((p) => (
            <li key={p.id} className="flex items-center gap-3 p-3">
              <Avatar size="sm">
                <AvatarImage src={avatarDataUri(p)} alt="" />
                <AvatarFallback aria-hidden>{p.iniciais}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 text-sm">
                <div className="truncate font-medium">{p.nome}</div>
                <div className="truncate text-xs text-muted-foreground">{p.email}</div>
              </div>
              <span className="ml-auto text-xs text-muted-foreground">{p.cargo}</span>
            </li>
          ))}
        </ul>
      ),
      code: `{/* O nome já está ao lado: a imagem é decorativa (alt="") */}
<Avatar size="sm">
  <AvatarImage src={foto} alt="" />
  <AvatarFallback aria-hidden>AS</AvatarFallback>
</Avatar>`,
    },
  ],
});
