import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PasscodeScreen, type PasscodeScreenProps } from "./PasscodeScreen";

test("sends the passcode, then explains a wrong one and starts again", async () => {
  const onSignIn = jest
    .fn<Promise<string | undefined>, Parameters<PasscodeScreenProps["onSignIn"]>>()
    .mockResolvedValue("That is not the passcode.");
  render(<PasscodeScreen onSignIn={onSignIn} />);
  const field = screen.getByLabelText("Passcode");
  expect(field).toHaveFocus();
  expect(field).toHaveAttribute("type", "password");
  await userEvent.type(field, "invented{Enter}");
  expect(onSignIn.mock.calls[0][1].get("passcode")).toBe("invented");
  expect(await screen.findByRole("status")).toHaveTextContent(
    "That is not the passcode.",
  );
  expect(field).toHaveAccessibleDescription("That is not the passcode.");
  expect(field).toHaveValue("");
  expect(field).toHaveFocus();
});
