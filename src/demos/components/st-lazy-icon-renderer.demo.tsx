import { StarIcon } from "lucide-react";
import { StLazyIconRenderer } from "@/components/st-lazy-icon-renderer";
import { avatarDataUri, PESSOAS } from "../_shared/data/ui-loaders-layouts";
import { DemoGrid, DemoItem, DemoRow } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

export default defineDemo({
  id: "st-lazy-icon-renderer",
  title: "StLazyIconRenderer",
  category: "UI",
  description: "Renderiza ícones por nome Lucide (carregamento sob demanda), classes FontAwesome, URL de imagem ou ReactNode.",
  components: ["StLazyIconRenderer"],
  keywords: ["ícone", "lucide", "fontawesome", "imagem", "dinâmico", "lazy"],
  sections: [
    {
      id: "lucide",
      title: "Nome Lucide",
      props: ['icon="house"', 'icon="user"', 'icon="settings"'],
      render: () => (
        <DemoRow>
          {["house", "user", "settings", "bell", "shopping-cart"].map((nome) => (
            <DemoItem key={nome} label={nome}>
              <StLazyIconRenderer icon={nome} />
            </DemoItem>
          ))}
        </DemoRow>
      ),
    },
    {
      id: "tamanho-cor",
      title: "Tamanho, cor e traço",
      props: ["size", "color", "strokeWidth", "className"],
      render: () => (
        <DemoRow>
          <StLazyIconRenderer icon="star" size={16} />
          <StLazyIconRenderer icon="star" size={32} color="#ea580c" />
          <StLazyIconRenderer icon="star" size={48} strokeWidth={1} className="text-primary" />
        </DemoRow>
      ),
    },
    {
      id: "acessivel",
      title: "Ícone com significado",
      description: "Ícones informativos recebem `aria-label`; decorativos devem ficar sem rótulo.",
      props: ['aria-label="Alerta"'],
      render: () => (
        <DemoRow>
          <StLazyIconRenderer icon="triangle-alert" size={24} aria-label="Alerta" role="img" className="text-destructive" />
          <StLazyIconRenderer icon="check" size={24} aria-hidden />
        </DemoRow>
      ),
    },
    {
      id: "fontawesome",
      title: "Classes FontAwesome",
      description: "Requer a folha de estilos do FontAwesome na aplicação; aqui só o contêiner é exibido.",
      props: ['icon="fa-solid fa-user"', "size"],
      render: () => (
        <DemoRow>
          <StLazyIconRenderer icon="fa-solid fa-user" size={24} aria-label="Usuário" />
          <StLazyIconRenderer icon="fas fa-envelope" size={24} />
        </DemoRow>
      ),
    },
    {
      id: "imagem",
      title: "URL de imagem",
      props: ['icon="data:image/svg+xml..."', "alt"],
      render: () => (
        <DemoRow>
          <StLazyIconRenderer icon={avatarDataUri(PESSOAS[1])} size={40} alt={`Avatar de ${PESSOAS[1].nome}`} className="rounded-full dark:invert-0" />
          <StLazyIconRenderer icon={avatarDataUri(PESSOAS[2])} size={40} className="rounded-full dark:invert-0" />
        </DemoRow>
      ),
    },
    {
      id: "react-node",
      title: "ReactNode",
      props: ["icon={<StarIcon />}"],
      render: () => (
        <DemoGrid cols={3}>
          <StLazyIconRenderer icon={<StarIcon className="size-6 text-amber-500" aria-hidden />} />
        </DemoGrid>
      ),
    },
    {
      id: "invalido",
      title: "Nome inexistente e valor vazio",
      description: "Nomes desconhecidos caem no fallback de imagem; `icon` vazio não renderiza nada.",
      props: ['icon=""'],
      render: () => (
        <DemoRow>
          <StLazyIconRenderer icon="" />
          <span className="text-xs text-muted-foreground">(nada renderizado acima)</span>
        </DemoRow>
      ),
    },
  ],
});
