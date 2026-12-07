import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AmountField } from "../AmountField";

describe("AmountField", () => {
  it("calls onChange with the parsed stroop amount for valid input", () => {
    const onChange = vi.fn();
    render(<AmountField label="Amount" onChange={onChange} />);

    fireEvent.change(screen.getByPlaceholderText("0.00"), { target: { value: "1.5" } });
    expect(onChange).toHaveBeenLastCalledWith("15000000");
  });

  it("calls onChange(null) and shows an error for invalid input", () => {
    const onChange = vi.fn();
    render(<AmountField label="Amount" onChange={onChange} />);

    fireEvent.change(screen.getByPlaceholderText("0.00"), { target: { value: "abc" } });
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByText(/enter a valid amount/i)).toBeInTheDocument();
  });

  it("rejects zero and negative amounts", () => {
    const onChange = vi.fn();
    render(<AmountField label="Amount" onChange={onChange} />);

    fireEvent.change(screen.getByPlaceholderText("0.00"), { target: { value: "0" } });
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByText(/must be positive/i)).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText("0.00"), { target: { value: "-5" } });
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("clears the error and calls onChange(null) when the field is emptied", () => {
    const onChange = vi.fn();
    render(<AmountField label="Amount" onChange={onChange} />);

    const input = screen.getByPlaceholderText("0.00");
    fireEvent.change(input, { target: { value: "abc" } });
    expect(screen.getByText(/enter a valid amount/i)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "" } });
    expect(screen.queryByText(/enter a valid amount/i)).not.toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith(null);
  });
});
