import { Button } from "@/components/ui/button";
import { toast, Toaster } from "@/components/ui/toast";
import { DemoRow } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

export default defineDemo({
  id: "toast",
  title: "Toast",
  category: "UI",
  description: "Notificações temporárias empilhadas, anunciadas por leitores de tela e fechadas por teclado ou swipe.",
  components: ["Toaster", "toast", "ToastProvider", "useToastManager", "createToastManager"],
  keywords: ["notificação", "snackbar", "aviso", "mensagem", "alerta"],
  sections: [
    {
      id: "basico",
      title: "Básico",
      props: ["toast.add({ title, description })"],
      render: () => (
        <Toaster>
          <Button onClick={() => toast.add({ title: "Pedido enviado", description: "Pedido #4821 enviado para a transportadora." })}>
            Mostrar toast
          </Button>
        </Toaster>
      ),
    },
    {
      id: "tipos",
      title: "Tipos",
      description: "Cada tipo tem ícone e rótulo para leitores de tela (não depende só da cor).",
      props: ['type="success"', 'type="info"', 'type="warning"', 'type="error"', 'type="loading"'],
      render: () => (
        <Toaster>
          <DemoRow>
            <Button variant="outline" onClick={() => toast.add({ type: "success", title: "Salvo com sucesso" })}>Sucesso</Button>
            <Button variant="outline" onClick={() => toast.add({ type: "info", title: "Nova versão disponível" })}>Informação</Button>
            <Button variant="outline" onClick={() => toast.add({ type: "warning", title: "Estoque baixo", description: "Restam 3 unidades." })}>Atenção</Button>
            <Button variant="outline" onClick={() => toast.add({ type: "error", title: "Falha ao salvar", description: "Verifique sua conexão." })}>Erro</Button>
            <Button variant="outline" onClick={() => toast.add({ type: "loading", title: "Processando…", timeout: 3000 })}>Carregando</Button>
          </DemoRow>
        </Toaster>
      ),
    },
    {
      id: "acao",
      title: "Com ação",
      props: ["actionProps"],
      render: () => (
        <Toaster>
          <Button
            variant="outline"
            onClick={() =>
              toast.add({
                title: "Item removido",
                description: "O produto saiu do carrinho.",
                actionProps: { children: "Desfazer", onClick: () => toast.add({ title: "Item restaurado" }) },
              })
            }
          >
            Remover item
          </Button>
        </Toaster>
      ),
    },
    {
      id: "duracao",
      title: "Duração (timeout)",
      props: ["timeout={1500}", "timeout={0}"],
      render: () => (
        <Toaster>
          <DemoRow>
            <Button variant="outline" onClick={() => toast.add({ title: "Some em 1,5 s", timeout: 1500 })}>Curto</Button>
            <Button variant="outline" onClick={() => toast.add({ title: "Fica até fechar", description: "timeout=0 desliga o fechamento automático.", timeout: 0 })}>
              Persistente
            </Button>
          </DemoRow>
        </Toaster>
      ),
    },
    {
      id: "promessa",
      title: "Promessa",
      props: ["toast.promise"],
      render: () => (
        <Toaster>
          <Button
            variant="outline"
            onClick={() =>
              toast.promise(new Promise<string>((resolve) => setTimeout(() => resolve("Relatório"), 1500)), {
                loading: "Gerando relatório…",
                success: (nome: string) => `${nome} gerado`,
                error: "Falha ao gerar",
              })
            }
          >
            Gerar relatório
          </Button>
        </Toaster>
      ),
    },
    {
      id: "limite",
      title: "Limite de toasts visíveis",
      props: ["limit={2}"],
      render: () => (
        <Toaster limit={2}>
          <Button variant="outline" onClick={() => toast.add({ title: `Notificação ${new Date().toLocaleTimeString("pt-BR")}` })}>
            Disparar várias
          </Button>
        </Toaster>
      ),
    },
  ],
});
