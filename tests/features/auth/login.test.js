/**
 * Kitchen staff sign-in: two-step flow against the (mocked) auth service.
 */
import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";

jest.mock("../../../src/services/auth.service", () => ({
  requestStaffOtp: jest.fn(),
  verifyStaffOtp: jest.fn(),
}));

const { requestStaffOtp, verifyStaffOtp } = require("../../../src/services/auth.service");
const LoginScreen = require("../../../src/features/auth/LoginScreen").default;

function setWidth(width) {
  jest
    .spyOn(require("react-native"), "useWindowDimensions")
    .mockReturnValue({ width, height: 800 });
}

describe("Kitchen login", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setWidth(1280);
  });

  it("rejects an invalid mobile number without calling the backend", async () => {
    await render(<LoginScreen onLoginSuccess={jest.fn()} />);
    await fireEvent.changeText(screen.getByLabelText(/^Mobile number/), "12345");
    await fireEvent.press(screen.getByText("Send OTP"));
    expect(screen.getByText("Enter a valid 10-digit mobile number.")).toBeTruthy();
    expect(requestStaffOtp).not.toHaveBeenCalled();
  });

  it("keeps only digits and at most ten of them", async () => {
    await render(<LoginScreen onLoginSuccess={jest.fn()} />);
    const input = screen.getByLabelText(/^Mobile number/);
    await fireEvent.changeText(input, "98a76-54 32109");
    expect(input.props.value).toBe("9876543210");
  });

  it("sends the code, shows the masked number and verifies the 4-digit code", async () => {
    requestStaffOtp.mockResolvedValue({ success: true });
    verifyStaffOtp.mockResolvedValue({ staff: { id: "s1", name: "Chef" } });
    const onLoginSuccess = jest.fn();
    await render(<LoginScreen onLoginSuccess={onLoginSuccess} />);

    await fireEvent.changeText(screen.getByLabelText(/^Mobile number/), "9876543210");
    await fireEvent.press(screen.getByText("Send OTP"));
    expect(requestStaffOtp).toHaveBeenCalledWith("9876543210");

    expect(await screen.findByText("Verify your mobile number")).toBeTruthy();
    expect(screen.getByText("+91 ••••••3210")).toBeTruthy();
    expect(screen.getByText(/Resend code in \d+s/)).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText(/^Verification code/), "4821");
    await fireEvent.press(screen.getByText("Verify & Sign In"));
    expect(verifyStaffOtp).toHaveBeenCalledWith("9876543210", "4821");
    await waitFor(() => expect(onLoginSuccess).toHaveBeenCalledWith({ id: "s1", name: "Chef" }));
  });

  it("shows the backend's message for a wrong or expired code and stays on the code step", async () => {
    requestStaffOtp.mockResolvedValue({ success: true });
    verifyStaffOtp.mockRejectedValue(new Error("The code has expired. Request a new one."));
    const onLoginSuccess = jest.fn();
    await render(<LoginScreen onLoginSuccess={onLoginSuccess} />);

    await fireEvent.changeText(screen.getByLabelText(/^Mobile number/), "9876543210");
    await fireEvent.press(screen.getByText("Send OTP"));
    await fireEvent.changeText(await screen.findByLabelText(/^Verification code/), "1111");
    await fireEvent.press(screen.getByText("Verify & Sign In"));

    expect(await screen.findByText("The code has expired. Request a new one.")).toBeTruthy();
    expect(screen.getByText("Verify your mobile number")).toBeTruthy();
    expect(onLoginSuccess).not.toHaveBeenCalled();
  });

  it("returns to the number step to edit the mobile number", async () => {
    requestStaffOtp.mockResolvedValue({ success: true });
    await render(<LoginScreen onLoginSuccess={jest.fn()} />);
    await fireEvent.changeText(screen.getByLabelText(/^Mobile number/), "9876543210");
    await fireEvent.press(screen.getByText("Send OTP"));
    await fireEvent.press(await screen.findByText("Edit mobile number"));
    expect(screen.getByText("Welcome back")).toBeTruthy();
    expect(screen.getByLabelText(/^Mobile number/).props.value).toBe("9876543210");
  });

  it("shows a request failure on the number step", async () => {
    requestStaffOtp.mockRejectedValue(new Error("Too many attempts. Try again in a few minutes."));
    await render(<LoginScreen onLoginSuccess={jest.fn()} />);
    await fireEvent.changeText(screen.getByLabelText(/^Mobile number/), "9876543210");
    await fireEvent.press(screen.getByText("Send OTP"));
    expect(await screen.findByText("Too many attempts. Try again in a few minutes.")).toBeTruthy();
    expect(screen.getByText("Welcome back")).toBeTruthy();
  });

  it("uses a single column without the branding illustration on mobile", async () => {
    setWidth(390);
    await render(<LoginScreen onLoginSuccess={jest.fn()} />);
    expect(screen.queryByText("Cook. Serve.", { exact: false })).toBeNull();
    expect(screen.getByText("Macra Kitchen")).toBeTruthy();
  });
});
