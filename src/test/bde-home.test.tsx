import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Route } from "@/routes/index";

describe("BDE home interactions", () => {
  it("records a sample poll choice and shows results", () => {
    const Component = Route.options.component;
    if (!Component) throw new Error("Home component is missing");

    render(<Component />);
    fireEvent.click(screen.getByRole("radio", { name: /tournoi interclasses/i }));
    fireEvent.click(screen.getByRole("button", { name: /^voter/i }));

    expect(screen.getByText(/merci, ton vote est comptabilisé/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /vote envoyé/i })).toBeDisabled();
  });

  it("records interest in an upcoming event", () => {
    const Component = Route.options.component;
    if (!Component) throw new Error("Home component is missing");

    render(<Component />);
    const buttons = screen.getAllByRole("button", { name: /ça m’intéresse/i });
    const firstButton = buttons.at(0);
    if (!firstButton) throw new Error("Event interest button is missing");
    fireEvent.click(firstButton);

    expect(screen.getByRole("button", { name: /intérêt enregistré/i })).toBeInTheDocument();
  });
});