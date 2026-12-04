import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { expectNoA11yViolations } from "../a11y";

describe("Input / Label / Textarea", () => {
  it("associa o rótulo ao campo e usa autocomplete off por padrão", () => {
    render(
      <>
        <Label htmlFor="n">Nome</Label>
        <Input id="n" />
      </>,
    );
    const campo = screen.getByLabelText("Nome");
    expect(campo).toHaveAttribute("autocomplete", "off");
  });

  it("permite sobrescrever autocomplete e repassa ref/className", () => {
    render(<Input aria-label="E-mail" autoComplete="email" className="extra" />);
    const campo = screen.getByLabelText("E-mail");
    expect(campo).toHaveAttribute("autocomplete", "email");
    expect(campo).toHaveClass("extra");
  });

  it("expõe estado inválido e desabilitado", () => {
    render(
      <>
        <Input aria-label="A" aria-invalid />
        <Input aria-label="B" disabled />
        <Textarea aria-label="C" aria-invalid />
      </>,
    );
    expect(screen.getByLabelText("A")).toBeInvalid();
    expect(screen.getByLabelText("B")).toBeDisabled();
    expect(screen.getByLabelText("C")).toBeInvalid();
  });

  it("Textarea renderiza com autocomplete off", () => {
    render(<Textarea aria-label="Mensagem" />);
    expect(screen.getByRole("textbox", { name: "Mensagem" })).toHaveAttribute("autocomplete", "off");
  });

  it("não tem violações de acessibilidade", async () => {
    const { container } = render(
      <form>
        <Label htmlFor="x">Campo</Label>
        <Input id="x" />
        <Label htmlFor="y">Texto</Label>
        <Textarea id="y" />
      </form>,
    );
    await expectNoA11yViolations(container);
  });
});

describe("Separator", () => {
  it("é um separator semântico por padrão", () => {
    render(<Separator />);
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal");
  });

  it("vertical informa a orientação", () => {
    render(<Separator orientation="vertical" />);
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  });

  it("decorative remove o papel de separator", () => {
    render(<Separator decorative />);
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
  });
});

describe("Spinner", () => {
  it("anuncia 'Carregando' como status", () => {
    render(<Spinner />);
    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
  });

  it("aceita rótulo customizado", () => {
    render(<Spinner aria-label="Carregando pedidos" />);
    expect(screen.getByRole("status", { name: "Carregando pedidos" })).toBeInTheDocument();
  });

  it("aria-hidden remove o status", () => {
    render(<Spinner aria-hidden />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("sem violações de acessibilidade", async () => {
    const { container } = render(<Spinner />);
    await expectNoA11yViolations(container);
  });
});

describe("Skeleton", () => {
  it("repassa className e atributos, com pulso reduzível", () => {
    render(<Skeleton data-testid="sk" className="h-4" />);
    const el = screen.getByTestId("sk");
    expect(el).toHaveClass("h-4", "animate-pulse", "motion-reduce:animate-none");
  });
});

describe("Badge", () => {
  it("renderiza o texto e a variante", () => {
    render(<Badge variant="destructive">Cancelado</Badge>);
    expect(screen.getByText("Cancelado")).toHaveClass("text-destructive");
  });

  it("sem violações de acessibilidade", async () => {
    const { container } = render(<Badge>Pago</Badge>);
    await expectNoA11yViolations(container);
  });
});

describe("Card", () => {
  it("compõe cabeçalho, título, descrição e conteúdo", () => {
    render(
      <Card size="sm">
        <CardHeader>
          <CardTitle>Resumo</CardTitle>
          <CardDescription>Novembro</CardDescription>
        </CardHeader>
        <CardContent>R$ 100,00</CardContent>
      </Card>,
    );
    expect(screen.getByText("Resumo")).toHaveAttribute("data-slot", "card-title");
    expect(screen.getByText("R$ 100,00")).toBeInTheDocument();
    expect(document.querySelector('[data-slot="card"]')).toHaveAttribute("data-size", "sm");
  });
});

describe("Avatar", () => {
  it("mostra o fallback quando não há imagem", async () => {
    const { container } = render(
      <AvatarGroup>
        <Avatar size="lg">
          <AvatarFallback>AS</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>,
    );
    expect(screen.getByText("AS")).toBeInTheDocument();
    expect(screen.getByText("+3")).toBeInTheDocument();
    expect(container.querySelector('[data-slot="avatar"]')).toHaveAttribute("data-size", "lg");
    await expectNoA11yViolations(container);
  });
});

describe("Table", () => {
  it("renderiza tabela semântica com legenda e cabeçalhos", async () => {
    const { container } = render(
      <Table containerClassName="max-h-10">
        <TableCaption>Pedidos</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Pedido</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>PED-1</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(screen.getByRole("table", { name: "Pedidos" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Pedido" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "PED-1" })).toBeInTheDocument();
    expect(container.querySelector('[data-slot="table-container"]')).toHaveClass("max-h-10");
    await expectNoA11yViolations(container);
  });
});
