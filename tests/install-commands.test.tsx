import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { InstallCommands, registryItemsFor } from "@/demos/_shared/install-commands";

describe("InstallCommands", () => {
  it("acha os itens do registry pelos componentes da demo", () => {
    expect(registryItemsFor(["StTable"])).toEqual(["st-table"]);
    expect(registryItemsFor(["StLoaderBoxes", "StLoaderSquares"]).sort()).toEqual(["loader-boxes", "loader-squares"]);
    expect(registryItemsFor(["Button"])).toEqual([]);
  });

  it("não renderiza nada sem item no registry", () => {
    const { container } = render(<InstallCommands components={["Button"]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("mostra o comando de cada gerenciador", async () => {
    render(<InstallCommands components={["StCard"]} />);
    expect(screen.getByText(/^pnpm dlx shadcn@latest add http.*\/r\/st-card\.json$/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "npm" }));
    expect(screen.getByText(/^npx shadcn@latest add .*st-card\.json$/)).toBeInTheDocument();
  });
});
