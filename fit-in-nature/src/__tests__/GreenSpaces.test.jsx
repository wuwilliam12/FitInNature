import React from "react";
import { BrowserRouter } from "react-router-dom";
import { render, screen, waitFor } from "@testing-library/react";
import Green_Spaces from "../pages/green_spaces/Green_Spaces";

const mockPayload = {
  items: [
    { id: "1", name: "Alpha Park", address: "123", states: "TX", cost: "Free" },
    { id: "2", name: "Beta Park", address: "456", states: "CA", cost: "$10" },
  ],
  total_items: 2,
  total_pages: 1,
  page: 1,
};

const renderParks = () =>
  render(
    <BrowserRouter>
      <Green_Spaces />
    </BrowserRouter>
  );

describe("Green_Spaces Component", () => {
  beforeEach(() => {
    jest.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      json: async () => mockPayload,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("shows loading spinner initially", () => {
    renderParks();
    expect(screen.getByText(/loading green spaces/i)).toBeInTheDocument();
  });

  it("renders green spaces data correctly after load", async () => {
    renderParks();

    await waitFor(() => {
      expect(screen.getByText("Alpha Park")).toBeInTheDocument();
      expect(screen.getByText("Beta Park")).toBeInTheDocument();
    });

    const totalText = await screen.findAllByText((content, node) =>
      node?.textContent.includes("Total green spaces:")
    );
    expect(totalText.length).toBeGreaterThan(0);

    const pageLabels = await screen.findAllByText((content, node) =>
      node?.textContent.includes("Page 1 of 1")
    );
    expect(pageLabels.length).toBeGreaterThan(0);

    expect(screen.getByRole("button", { name: /Prev/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Next/i })).toBeDisabled();
  });
});