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
  it("records interest in an upcoming event", () => {
    const Component = Route.options.component;
    if (!Component) throw new Error("Home component is missing");

    render(<QueryClientProvider client={new QueryClient()}><Component /></QueryClientProvider>);
    const buttons = screen.getAllByRole("button", { name: /ça m’intéresse/i });
    const firstButton = buttons.at(0);
    if (!firstButton) throw new Error("Event interest button is missing");
    fireEvent.click(firstButton);

    expect(screen.getByRole("button", { name: /intérêt enregistré/i })).toBeInTheDocument();
  });
});
