import React from "react";
import { BrowserRouter } from "react-router-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import Events from "../pages/activities_events/Events";

const eventsPayload = {
  items: [
    { id: "1", name: "Alpha Event", type: "Hike", date: "2025-05-01", location: "X", cost: "Free" },
    { id: "2", name: "Beta Event", type: "Talk", date: "2025-06-01", location: "Y", cost: "$5" },
  ],
  total_items: 2,
  total_pages: 1,
  page: 1,
};

const renderEvents = () =>
  render(
    <BrowserRouter>
      <Events />
    </BrowserRouter>
  );

describe("Events Component", () => {
  beforeEach(() => {
    jest.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      json: async () => eventsPayload,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("renders loading spinner initially", () => {
    renderEvents();
    expect(screen.getByText(/loading events/i)).toBeInTheDocument();
  });

  it("renders fetched events", async () => {
    renderEvents();
    expect(await screen.findByText("Alpha Event")).toBeInTheDocument();
    expect(screen.getByText("Beta Event")).toBeInTheDocument();
  });

  it("opens and closes the event creation modal", async () => {
    renderEvents();

    const openBtn = screen.getByRole("button", { name: /create an event/i });
    fireEvent.click(openBtn);

    // Modal opens
    expect(await screen.findByText(/Enter In Event Details/i)).toBeInTheDocument();

    // Modal close button has aria-label only
    const closeBtn = screen.getByLabelText(/close/i);
    fireEvent.click(closeBtn);
  });
});