import { render, screen } from "@testing-library/react";
import Login from "../../../../src/components/authentication/login/Login";
import { MemoryRouter } from "react-router-dom";
import React from "react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { library } from "@fortawesome/fontawesome-svg-core";
import { fab } from "@fortawesome/free-brands-svg-icons";

library.add(fab);

const mockDoLogin = jest.fn();

jest.mock("../../../../src/presenter/authentication/LoginPresenter", () => {
  return {
    LoginPresenter: jest.fn().mockImplementation(() => {
      return {
        checkSubmitButtonStatus: (alias: string, password: string): boolean => {
          return !alias || !password;
        },
        doLogin: mockDoLogin
      };
    })
  };
});

describe("Login Component", () => {
  beforeEach(() => {
    mockDoLogin.mockClear();
  });

  it("first rendered sign in button is disabled", () => {
    const { signInButton } = renderLoginAndGetElement("/");
    expect(signInButton).toBeDisabled();
  });

  it("enables the sign in button if alias and password fields both have text", async () => {
    const { signInButton, aliasField, passwordField, user } = renderLoginAndGetElement("/");
    await user.type(aliasField, "ChickenNuggets");
    await user.type(passwordField, "Timothy");
    expect(signInButton).toBeEnabled();
  });

  it("if either field is cleared the button is disabled", async () => {
    const { signInButton, aliasField, passwordField, user } = renderLoginAndGetElement("/");
    await user.type(aliasField, "ChickenNuggets");
    await user.type(passwordField, "Timothy");
    expect(signInButton).toBeEnabled();
    await user.clear(aliasField);
    expect(signInButton).toBeDisabled();
    await user.type(aliasField, "ChickenNuggets");
    expect(signInButton).toBeEnabled();
    await user.clear(passwordField);
    expect(signInButton).toBeDisabled();
  });

  it("calls the presenter's login method with correct parameters when sign-in button is pressed", async () => {
    const { signInButton, aliasField, passwordField, user } = renderLoginAndGetElement("/login-test");
    
    await user.type(aliasField, "ChickenNuggets");
    await user.type(passwordField, "Timothy");
    
    await user.click(signInButton);
    
    expect(mockDoLogin).toHaveBeenCalledWith(
      "ChickenNuggets", 
      "Timothy", 
      false,
      "/login-test"
    );
  });
});

const renderLogin = (originalUrl: string) => {
  return render(
    <MemoryRouter>
      <Login originalUrl={originalUrl} />
    </MemoryRouter>
  );
};

const renderLoginAndGetElement = (originalUrl: string) => {
  const user = userEvent.setup();
  renderLogin(originalUrl);
  const signInButton = screen.getByRole("button", { name: /Sign in/i });
  
  const aliasField = screen.getByLabelText(/alias/i, { selector: 'input' });
  const passwordField = screen.getByLabelText(/password/i, { selector: 'input' });
  
  return { signInButton, aliasField, passwordField, user };
};