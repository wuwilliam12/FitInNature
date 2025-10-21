import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders navigation bar", () => {
  render(<App />);
  expect(screen.getByText(/FitInNature/i)).toBeInTheDocument();
});

test("renders footer text", () => {
  render(<App />);
  expect(screen.getByText(/©/i)).toBeInTheDocument(); 
});