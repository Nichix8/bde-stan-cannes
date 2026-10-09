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
  it("shows the after class on Thursday 15 October without invented events", () => {
    const Component = Route.options.component;
    if (!Component) throw new Error("Home component is missing");
    render(<QueryClientProvider client={new QueryClient()}><Component /></QueryClientProvider>);
    expect(screen.getAllByText(/15 octobre/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/assemblée générale|tutorat|soirée d'automne/i)).toBeNull();
    void fireEvent;
  });
});
