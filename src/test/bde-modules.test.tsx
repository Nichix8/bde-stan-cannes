import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PollCard } from "@/components/bde/polls/PollCard";
import { hoodieOrdersToRows } from "@/components/bde/admin/AdminDashboard";
import { rowsToCsv } from "@/lib/admin-exports";
import { mockHoodieOrders, mockPolls } from "@/lib/bde-modules-mock";

describe("modules BDE", () => {
  it("après un vote, les choix sont remplacés par les résultats verrouillés", () => {
    render(<PollCard poll={mockPolls[0]!} />);
    fireEvent.click(screen.getByLabelText("Années 80"));
    fireEvent.click(screen.getByRole("button", { name: "Voter" }));
    expect(screen.queryByRole("button", { name: "Voter" })).toBeNull();
    expect(screen.getByText("Vote secret enregistré")).toBeTruthy();
  });

  it("l'export CSV des pulls contient le statut adhérent", () => {
    const csv = rowsToCsv(hoodieOrdersToRows(mockHoodieOrders));
    expect(csv).toContain('"Adhérent"');
    expect(csv).toContain('"Juan Ignacio";"MPSI";"Oui"');
  });
});
