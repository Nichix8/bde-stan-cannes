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
import { OlympiadesHub } from "@/components/bde/olympiades/OlympiadesHub";
import { OlympiadesAdmin } from "@/components/bde/olympiades/OlympiadesAdmin";

describe("BDE home & Olympiades 2A live system", () => {
  it("shows Olympiades 2e Annee on Saturday 21 November with the 5 filieres and zero hallucinated names", () => {
    const Component = Route.options.component;
    if (!Component) throw new Error("Home component is missing");
    render(
      <QueryClientProvider client={new QueryClient()}>
        <Component />
      </QueryClientProvider>,
    );

    expect(screen.getAllByText(/21 novembre/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Olympiades 2e Année/i).length).toBeGreaterThan(0);

    // All 5 2A filieres are displayed in the live scoreboard
    for (const team of ["MP", "PSI", "ECG2", "BL2", "STS2"]) {
      expect(screen.getAllByText(new RegExp(team)).length).toBeGreaterThan(0);
    }

    // Verifies absence of personal names (Yann, Lenna, Moreau, Sassi) and forbidden phrases
    expect(screen.queryByText(/yann|lenna|moreau|sassi/i)).toBeNull();
    expect(screen.queryByText(/command center/i)).toBeNull();
  });

  it("computes pool standings and general 500-point standings accurately from match scores", () => {
    const state = createInitialOlympiadesState();
    // Simulate FT-01: MP 3 - 1 PSI (completed, both with mixite bonus)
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

    // MP: 1 win (3 pts) + 1 mixite = 4 pool pts, diff +2
    expect(mpRow.played).toBe(1);
    expect(mpRow.won).toBe(1);
    expect(mpRow.poolPoints).toBe(4);
    expect(mpRow.diff).toBe(2);
    expect(mpRow.rank).toBe(1);

    // PSI: 1 loss (0 pt) + 1 mixite = 1 pool pt, diff -2
    expect(psiRow.played).toBe(1);
    expect(psiRow.lost).toBe(1);
    expect(psiRow.poolPoints).toBe(1);
    expect(psiRow.diff).toBe(-2);

    // Add Relay 1st place (70 pts) and Kop bonus (20 pts) to MP
    state.trackAndBonusPoints.MP.relais = 70;
    state.trackAndBonusPoints.MP.kop = 20;

    const general = computeGeneralStandings(state);
    const mpGeneral = general.find((g) => g.team === "MP")!;
    // 100 (1st in Foot) + 70 (Relais) + 20 (Kop) = 190 pts
    expect(mpGeneral.footballPts).toBe(100);
    expect(mpGeneral.relaisPts).toBe(70);
    expect(mpGeneral.kopPts).toBe(20);
    expect(mpGeneral.totalPts).toBe(190);
    expect(mpGeneral.rank).toBe(1);
  });

  it("renders OlympiadesHub with live pools, planning and native website forms", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <OlympiadesHub />
      </QueryClientProvider>,
    );

    expect(
      screen.getByText(/Classement General Inter-Filieres/i),
    ).toBeDefined();

    // Switch to Volunteer 1A form tab
    fireEvent.click(
      screen.getByRole("button", { name: /Formulaire Benevoles 1A/i }),
    );
    expect(
      screen.getByText(/Inscription Benevoles & Arbitres/i),
    ).toBeDefined();

    // Switch to Captain 2A form tab
    fireEvent.click(
      screen.getByRole("button", { name: /Formulaire Capitaines 2A/i }),
    );
    expect(
      screen.getByText(/Feuille de Delegation 2A/i),
    ).toBeDefined();
  });

  it("renders OlympiadesAdmin allowing admins to update match scores and track points", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <OlympiadesAdmin />
      </QueryClientProvider>,
    );

    expect(
      screen.getByText(/Gestion Live Olympiades 2A & Formulaires/i),
    ).toBeDefined();

    const scoreInput = screen.getByLabelText("Score MP FT-01") as HTMLInputElement;
    fireEvent.change(scoreInput, { target: { value: "4" } });
    expect(scoreInput.value).toBe("4");
  });
});
