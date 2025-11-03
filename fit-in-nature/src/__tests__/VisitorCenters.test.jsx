import React from "react";
import { BrowserRouter } from "react-router-dom";
import { render, screen, waitFor } from "@testing-library/react";
import Visitor_Centers from "../pages/visitor_centers/Visitor_Centers";

const mockPayload = {
  items: [
    { id: "1", name: "Alpha VC" },
    { id: "2", name: "Beta VC" },
  ],
  total_items: 2,
  total_pages: 3,
  page: 1,
};

const renderCenters = () =>
  render(
    <BrowserRouter>
      <Visitor_Centers />
    </BrowserRouter>
  );

describe("Centers Component", () => {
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
    renderCenters();
    expect(screen.getByText(/loading visitor centers/i)).toBeInTheDocument();
  });

  it("renders visitor centers data and pagination buttons", async () => {
    renderCenters();

    await waitFor(() => {
      expect(screen.getByText("Alpha VC")).toBeInTheDocument();
      expect(screen.getByText("Beta VC")).toBeInTheDocument();
    });

    const pageLabels = await screen.findAllByText((content, node) =>
      node.textContent.includes("Page 1 of 3")
    );
    expect(pageLabels.length).toBeGreaterThan(0);

    const prevButton = screen.getByRole("button", { name: /Prev/i });
    const nextButton = screen.getByRole("button", { name: /Next/i });

    expect(prevButton).toBeDisabled();
    expect(nextButton).not.toBeDisabled();
  });
});