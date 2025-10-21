import React from "react";
import { BrowserRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import { useUser } from "../contexts/UserContext";
import Navigation from "../pages/components/Navigation";

// Mock the user context at the correct path
jest.mock("../contexts/UserContext", () => ({
  useUser: jest.fn(),
}));

const renderNav = () =>
  render(
    <BrowserRouter>
      <Navigation />
    </BrowserRouter>
  );

describe("Navigation Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders brand images and main nav links", () => {
    useUser.mockReturnValue({ user: null });

    renderNav();

    // Brand is two <img> tags with empty alt text
    const imgs = screen.getAllByRole("presentation");
    expect(imgs.length).toBeGreaterThanOrEqual(2);

    expect(screen.getByRole("link", { name: /about/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /green spaces/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /visitor centers/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /activities\/events/i })).toBeInTheDocument();
  });

  it("shows Login when logged out", () => {
    useUser.mockReturnValue({ user: null });

    renderNav();
    expect(screen.getByRole("link", { name: /login/i })).toBeInTheDocument();
  });

  it("shows Profile when logged in", () => {
    useUser.mockReturnValue({ user: { id: "u1", name: "Tester" } });

    renderNav();
    expect(screen.getByRole("link", { name: /profile/i })).toBeInTheDocument();
  });
});