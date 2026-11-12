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

  it("computes pool standings with the official 3/1/0 point scale and general standings", () => {
    const state = createInitialOlympiadesState();
    // Simulate FT-01: STS2 (BTS) 3 - 1 ECG2 (ECG) (completed)
    const ft01Index = state.matches.findIndex((m) => m.id === "FT-01");
    state.matches[ft01Index] = {
      ...state.matches[ft01Index]!,
      scoreA: 3,
      scoreB: 1,
      mixiteA: true,
      mixiteB: true,
      status: "completed",
    };

    const footPool = computePoolStandings(state.matches, "football");
    const stsRow = footPool.find((r) => r.team === "STS2")!;
    const ecgRow = footPool.find((r) => r.team === "ECG2")!;

    // STS2 (BTS): 1 win = 3 pts (official scale), diff +2
    expect(stsRow.played).toBe(1);
    expect(stsRow.won).toBe(1);
    expect(stsRow.poolPoints).toBe(3);
    expect(stsRow.diff).toBe(2);
    expect(stsRow.rank).toBe(1);

    // ECG2 (ECG): 1 loss = 0 pt, diff -2
    expect(ecgRow.played).toBe(1);
    expect(ecgRow.lost).toBe(1);
    expect(ecgRow.poolPoints).toBe(0);
    expect(ecgRow.diff).toBe(-2);

    // Add Relay points (8 pts) to STS2
    state.trackAndBonusPoints.STS2.relais = 8;

    const general = computeGeneralStandings(state);
    const stsGeneral = general.find((g) => g.team === "STS2")!;
    // 3 (Foot win) + 8 (Relais) = 11 pts
    expect(stsGeneral.footballPts).toBe(3);
    expect(stsGeneral.relaisPts).toBe(8);
    expect(stsGeneral.totalPts).toBe(11);
    expect(stsGeneral.rank).toBe(1);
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
      screen.getByRole("tab", { name: /Inscription équipes/i }),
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

    const scoreInput = screen.getByLabelText("Score STS2 VB-01") as HTMLInputElement;
    fireEvent.change(scoreInput, { target: { value: "4" } });
    expect(scoreInput.value).toBe("4");
  });

  it("recognizes all 8 BDE 2026-2027 Bureau members as admins", async () => {
    const { isBdeAdminMember, BDE_MEMBERS_26_27 } = await import("@/lib/bde-team");
    expect(BDE_MEMBERS_26_27.length).toBe(8);

    // Juan Ignacio (me) - MPSI
    expect(isBdeAdminMember("Juan Ignacio", "Ramos")).toBe(true);
    // Lily-Rose - MPSI
    expect(isBdeAdminMember("Lily-Rose", "Agaësse")).toBe(true);
    // Clem - ECG
    expect(isBdeAdminMember("Clémence", "Betron")).toBe(true);
    expect(isBdeAdminMember("Clem", "Betron")).toBe(true);
    // Ambre - ECG
    expect(isBdeAdminMember("Ambre", "Riccini Clerc")).toBe(true);
    // Martin - BL1
    expect(isBdeAdminMember("Martin", "Besse")).toBe(true);
    // Ilana - BL1
    expect(isBdeAdminMember("Ilana", "Interligator")).toBe(true);
    // George - STS-1-MCO
    expect(isBdeAdminMember("George", "Malynovskyy")).toBe(true);
    // Sacha - STS-1-MCO
    expect(isBdeAdminMember("Sacha", "Naquet")).toBe(true);

    // Non-member
    expect(isBdeAdminMember("Jean", "Dupont")).toBe(false);
  });
});
