import React from "react";
import { BrowserRouter } from "react-router-dom";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Activities_Events from "../pages/activities_events/Activities_Events";
import { UserContext } from "../contexts/UserContext";

import { useModel } from '../util/useModel';

// Mock the useModel hook
jest.mock("../util/useModel", () => ({
  useModel: jest.fn(),
}));

const mockModel = {
  loading: false,
  instances: [
    {
      id: "1",
      name: "Alpha Event",
      type: "Hike",
      date: "2025-05-01",
      proximity: 3,
      state: "TX",
      cost: "Free",
    },
    {
      id: "2",
      name: "Beta Event",
      type: "Talk",
      date: "2025-06-01",
      proximity: 7,
      state: "CA",
      cost: "$5",
    },
  ],
  page: 1,
  totalPages: 1,
  searchTerm: "",
  setPage: jest.fn(),
  selectedStates: new Set(),
  selectedTypes: new Set(),
  cost: "all",
};

const renderEvents = () =>
  render(
    <BrowserRouter>
      <UserContext.Provider
        value={{
          user: { id: "123", name: "TestUser", email: "test@example.com" },
          setUser: jest.fn(),
        }}
      >
        <Activities_Events />
      </UserContext.Provider>
    </BrowserRouter>
  );

describe("Activities_Events Component", () => {
  beforeEach(() => {
    useModel.mockReturnValue({ ...mockModel });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("renders loading spinner initially", () => {
    useModel.mockReturnValue({ ...mockModel, loading: true, instances: [] });
    renderEvents();
    expect(screen.getByText(/loading activities\/events/i)).toBeInTheDocument();
  });

  it("renders fetched events", async () => {
    renderEvents();

    await waitFor(() => {
      expect(screen.getByText("Alpha Event")).toBeInTheDocument();
      expect(screen.getByText("Beta Event")).toBeInTheDocument();
    });
  });

  it("opens and closes the event creation modal", async () => {
    renderEvents();

    const openBtn = await screen.findByRole("button", {
      name: /create an event/i,
    });
    fireEvent.click(openBtn);

    expect(
      await screen.findByText(/Create a New Event/i)
    ).toBeInTheDocument();

    const closeBtn = screen.getByLabelText(/close/i);
    fireEvent.click(closeBtn);
  });
});