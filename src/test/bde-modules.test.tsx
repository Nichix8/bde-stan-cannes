import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { canChangeVote, PollCard } from "@/components/bde/polls/PollCard";
import { hoodieOrdersToRows } from "@/components/bde/admin/AdminDashboard";
import { rowsToCsv } from "@/lib/admin-exports";
import { mockPolls, type HoodieOrder } from "@/lib/bde-modules-mock";

describe("modules BDE", () => {
  const poll = { ...mockPolls[0]!, options: [
    { id: "a", label: "Halloween", votes: 3 },
    { id: "b", label: "Jazz Club", votes: 1 },
  ] };

  it("les statistiques sont visibles même sans compte validé", () => {
    render(<PollCard poll={poll} access="pending" />);
    expect(screen.getByText("75%")).toBeTruthy();
    expect(screen.getByText("4 votes au total")).toBeTruthy();
  });

  it("après un vote réussi, pas de double comptage local", async () => {
    render(<PollCard poll={poll} onVote={async () => true} />);
    fireEvent.click(screen.getByLabelText("Halloween"));
    fireEvent.click(screen.getByRole("button", { name: "Voter" }));
    expect(await screen.findByText("Vote secret enregistré")).toBeTruthy();
    expect(screen.getByText("4 votes au total")).toBeTruthy();
  });

  it("un vote est modifiable pendant 1 heure, puis non", () => {
    const now = new Date("2026-10-07T16:00:00Z").getTime();
    expect(canChangeVote("2026-10-07T15:01:00Z", now)).toBe(true);
    expect(canChangeVote("2026-10-07T14:59:00Z", now)).toBe(false);
  });

  it("un vote refusé ne marque pas le sondage comme voté", async () => {
    render(<PollCard poll={poll} onVote={async () => false} />);
    fireEvent.click(screen.getByLabelText("Halloween"));
    fireEvent.click(screen.getByRole("button", { name: "Voter" }));
    expect(await screen.findByRole("button", { name: "Voter" })).toBeTruthy();
    expect(screen.queryByText("Vote secret enregistré")).toBeNull();
  });

  it("l'export CSV des pulls contient le statut adhérent", () => {
    const orders: HoodieOrder[] = [
      { name: "Test", track: "MPSI", member: true, size: "M", price: 25 },
    ];
    const csv = rowsToCsv(hoodieOrdersToRows(orders));
    expect(csv).toContain('"Adhérent"');
    expect(csv).toContain('"Test";"MPSI";"Oui"');
  });
});
