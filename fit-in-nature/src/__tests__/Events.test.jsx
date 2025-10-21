import React from "react";
import { BrowserRouter } from "react-router-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import Events from "../pages/activities_events/Events";
import { UserContext } from "../contexts/UserContext";

const eventsPayload = {
  items: [
    {
      id: "1",
      name: "Alpha Event",
      type: "Hike",
      date: "2025-05-01",
      location: "X",
      cost: "Free",
    },
    {
      id: "2",
      name: "Beta Event",
      type: "Talk",
      date: "2025-06-01",
      location: "Y",
      cost: "$5",
    },
  ],
  total_items: 2,
  total_pages: 1,
  page: 1,
};

// ✅ mock fetch
const mockFetch = () =>
  jest.spyOn(global, "fetch").mockResolvedValue({
    ok: true,
    json: async () => eventsPayload,
  });

// ✅ helper to render with context
const renderEvents = () =>
  render(
    <BrowserRouter>
      <UserContext.Provider
        value={{
          user: { id: "123", name: "TestUser", email: "test@example.com" },
          setUser: jest.fn(),
        }}
      >
        <Events />
      </UserContext.Provider>
    </BrowserRouter>
  );

describe("Events Component", () => {
  beforeEach(() => {
    mockFetch();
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

    const openBtn = await screen.findByRole("button", {
      name: /create an event/i,
    });
    fireEvent.click(openBtn);

    // modal opens
    expect(
      await screen.findByText(/Enter In Event Details/i)
    ).toBeInTheDocument();

    const closeBtn = screen.getByLabelText(/close/i);
    fireEvent.click(closeBtn);
  });
});