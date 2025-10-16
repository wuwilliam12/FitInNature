import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Centers from "../pages/visitor_centers/Centers";

global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () =>
      Promise.resolve({
        items: [],
        total_pages: 1,
        total_items: 0,
      }),
  })
);

describe("Centers Component (Visitor Centers page)", () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  it("renders loading state initially", () => {
    render(
      <BrowserRouter>
        <Centers />
      </BrowserRouter>
    );
    expect(screen.getByText(/Loading visitor centers/i)).toBeInTheDocument();
  });

  it("renders visitor centers data after loading", async () => {
    const mockData = {
      items: [
        {
          name: "Grand Canyon Visitor Center",
          parkCode: "grca",
          url: "https://www.nps.gov/grca/planyourvisit/visitorcenters.htm",
        },
      ],
      total_pages: 1,
      total_items: 1,
    };

    fetch.mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockData),
      })
    );

    render(
      <BrowserRouter>
        <Centers />
      </BrowserRouter>
    );

    expect(await screen.findByText("Grand Canyon Visitor Center")).toBeInTheDocument();
    expect(screen.getByText(/Total visitor centers:/i)).toBeInTheDocument();
  });

  it("renders multiple centers correctly", async () => {
    const mockData = {
      items: [
        { name: "Yellowstone Visitor Center", parkCode: "yell" },
        { name: "Yosemite Visitor Center", parkCode: "yose" },
      ],
      total_pages: 1,
      total_items: 2,
    };

    fetch.mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockData),
      })
    );

    render(
      <BrowserRouter>
        <Centers />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Yellowstone Visitor Center")).toBeInTheDocument();
      expect(screen.getByText("Yosemite Visitor Center")).toBeInTheDocument();
    });
  });
});