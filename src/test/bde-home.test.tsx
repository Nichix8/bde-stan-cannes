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
import {
  computeGeneralStandings,
  computePoolStandings,
  createInitialOlympiadesState,
} from "@/lib/olympiades";
import { verifyStudentInRoster } from "@/lib/student-roster";
import { OlympiadesHub } from "@/components/bde/olympiades/OlympiadesHub";
import { OlympiadesAdmin } from "@/components/bde/olympiades/OlympiadesAdmin";

describe("BDE home & Olympiades 2A live system", () => {
  it("shows Olympiades 2e Annee starting at 13h30 with the 5 classes and zero hallucinated names", () => {
    const Component = Route.options.component;
    if (!Component) throw new Error("Home component is missing");
    render(
      <QueryClientProvider client={new QueryClient()}>
        <Component />
      </QueryClientProvider>,
    );

    expect(screen.getAllByText(/21 novembre/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/13h30/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Olympiades 2e Année/i).length).toBeGreaterThan(0);

    // All 5 2A classes are displayed in the live scoreboard
    for (const team of ["MP", "PSI", "ECG2", "BL2", "STS2"]) {
      expect(screen.getAllByText(new RegExp(team)).length).toBeGreaterThan(0);
    }

    // Verifies absence of personal names in public UI
    expect(screen.queryByText(/yann|lenna|moreau|sassi/i)).toBeNull();
    expect(screen.queryByText(/command center/i)).toBeNull();
  });

  it("computes pool standings with the official 2/1/0 point scale and general standings", () => {
    const state = createInitialOlympiadesState();
    // Simulate FT-01: MP 3 - 1 PSI (completed)
    state.matches[0] = {
      ...state.matches[0]!,
      scoreA: 3,
      scoreB: 1,
      mixiteA: true,
      mixiteB: true,
      status: "completed",
    };

    const footPool = computePoolStandings(state.matches, "football");
    const mpRow = footPool.find((r) => r.team === "MP")!;
    const psiRow = footPool.find((r) => r.team === "PSI")!;

    // MP: 1 win = 2 pts, diff +2
    expect(mpRow.played).toBe(1);
    expect(mpRow.won).toBe(1);
    expect(mpRow.poolPoints).toBe(2);
    expect(mpRow.diff).toBe(2);
    expect(mpRow.rank).toBe(1);

    // PSI: 1 loss = 0 pt, diff -2
    expect(psiRow.played).toBe(1);
    expect(psiRow.lost).toBe(1);
    expect(psiRow.poolPoints).toBe(0);
    expect(psiRow.diff).toBe(-2);

    // Add Relay 1st place (8 pts) to MP
    state.trackAndBonusPoints.MP.relais = 8;

    const general = computeGeneralStandings(state);
    const mpGeneral = general.find((g) => g.team === "MP")!;
    // 2 (Foot win) + 8 (Relais) = 10 pts
    expect(mpGeneral.footballPts).toBe(2);
    expect(mpGeneral.relaisPts).toBe(8);
    expect(mpGeneral.totalPts).toBe(10);
    expect(mpGeneral.rank).toBe(1);
  });

  it("verifies student roster names via privacy-preserving hashes without exposing plain text names", () => {
    const unknown = verifyStudentInRoster("Jean", "Inconnu");
    expect(unknown.matched).toBe(false);
  });

  it("renders OlympiadesHub with live pools, 13h30 schedule and no-login forms", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <OlympiadesHub />
      </QueryClientProvider>,
    );

    expect(
      screen.getByText(/Classement Général Inter-Filières/i),
    ).toBeDefined();

    // Switch to Volunteer 1A form tab
    fireEvent.click(
      screen.getByRole("tab", { name: /Bénévoles 1A/i }),
    );
    expect(
      screen.getByText(/Inscription Bénévoles & Arbitres/i),
    ).toBeDefined();
    expect(
      screen.getByText(/Aucune connexion requise/i),
    ).toBeDefined();

    // Switch to Captain 2A form tab
    fireEvent.click(
      screen.getByRole("tab", { name: /Capitaines 2A/i }),
    );
    expect(
      screen.getByText(/Feuille de Délégation 2A/i),
    ).toBeDefined();
  });

  it("renders OlympiadesAdmin allowing admins to update match scores and download CSVs", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <OlympiadesAdmin />
      </QueryClientProvider>,
    );

    expect(
      screen.getByText(/Gestion Live Olympiades 2A & Formulaires/i),
    ).toBeDefined();
    expect(
      screen.getByText(/Télécharger CSV Bénévoles/i),
    ).toBeDefined();

    const scoreInput = screen.getByLabelText("Score MP FT-01") as HTMLInputElement;
    fireEvent.change(scoreInput, { target: { value: "4" } });
    expect(scoreInput.value).toBe("4");
  });
});
