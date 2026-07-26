import { render, screen } from "@testing-library/react";
import FabricCalculatorSection from "../components/landing/fabricCalculator/FabricCalculatorSection.jsx";

describe("FabricCalculatorSection", () => {
  it("renders the fabric calculator tabs and unit toggle", () => {
    render(<FabricCalculatorSection />);

    expect(screen.getByText("Fabric Calculator")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /binding/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /backing/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /piece count/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /inches/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /centimeters/i }),
    ).toBeInTheDocument();
  });
});
