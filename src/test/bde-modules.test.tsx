import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PollCard } from "@/components/bde/polls/PollCard";
import { hoodieOrdersToRows } from "@/components/bde/admin/AdminDashboard";
import { rowsToCsv } from "@/lib/admin-exports";
import { mockPolls, type HoodieOrder } from "@/lib/bde-modules-mock";

describe("modules BDE", () => {
  it("après un vote, les choix sont remplacés par les résultats verrouillés", () => {
    render(<PollCard poll={mockPolls[0]!} />);
    fireEvent.click(screen.getByLabelText("Halloween"));
    fireEvent.click(screen.getByRole("button", { name: "Voter" }));
    expect(screen.queryByRole("button", { name: "Voter" })).toBeNull();
    expect(screen.getByText("Vote secret enregistré")).toBeTruthy();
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
