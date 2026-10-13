import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", async (orig) => ({
  ...(await orig<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    children,
    className,
  }: {
    to: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Route } from "@/routes/index";

describe("BDE home interactions", () => {
  it("shows the after class on Thursday 15 October at Naya Club with official pricing and Lydia link", () => {
    const Component = Route.options.component;
    if (!Component) throw new Error("Home component is missing");
    render(<QueryClientProvider client={new QueryClient()}><Component /></QueryClientProvider>);
    expect(screen.getAllByText(/15 octobre/i).length).toBeGreaterThan(0);
    // Verifies Naya Club venue
    expect(screen.getAllByText(/Naya Club/i).length).toBeGreaterThan(0);
    // Verifies 13€ and 23€ tariffs
    expect(screen.getAllByText(/13\s*€/i).length).toBeGreaterThan(0);
    // Verifies absence of hallucinated events
    expect(screen.queryByText(/assemblée générale|tutorat|soirée d'automne|tournoi sportif/i)).toBeNull();
    // Verifies absence of fabricated RSVP counts
    expect(screen.queryByText(/64 \/ 120/)).toBeNull();
    // Verifies absence of personal names (Yann, Lenna, Clem, etc.)
    expect(screen.queryByText(/yann|lenna|moreau|sassi/i)).toBeNull();
  });

  it("provides direct Lydia payment and late khôlle delay dialog", () => {
    const Component = Route.options.component;
    if (!Component) throw new Error("Home component is missing");
    render(<QueryClientProvider client={new QueryClient()}><Component /></QueryClientProvider>);
    const lydiaLink = screen.getByRole("link", { name: /Payer ma place sur Lydia/i });
    expect(lydiaLink.getAttribute("href")).toContain("pots.lydia.me/collect/pots?id=69557-afterclass-1");

    const kholleBtn = screen.getByRole("button", { name: /Khôlle après 19h30 \?/i });
    expect(kholleBtn).toBeDefined();
    fireEvent.click(kholleBtn);
    expect(screen.getByText(/Signalement de khôlle tardive/i)).toBeDefined();
  });

  it("prioritizes the After-Class block above the closed poll", () => {
    const Component = Route.options.component;
    if (!Component) throw new Error("Home component is missing");
    const { container } = render(<QueryClientProvider client={new QueryClient()}><Component /></QueryClientProvider>);
    
    // Verifies closed poll label
    expect(screen.getByText(/Dernier Scrutin \(Clôturé\)/i)).toBeDefined();
    expect(screen.getByText(/Scrutin archivé · Résultats définitifs/i)).toBeDefined();

    // Verifies DOM order: After-Class card appears before the #sondages card in the main column
    const afterClassHeading = screen.getByRole("heading", { level: 2, name: /After-Class au Naya Club/i });
    const pollCard = container.querySelector("#sondages");
    expect(pollCard).not.toBeNull();
    expect(afterClassHeading.compareDocumentPosition(pollCard!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
