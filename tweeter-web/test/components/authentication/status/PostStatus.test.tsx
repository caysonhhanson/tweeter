import { render, screen } from "@testing-library/react";
import PostStatus from "../../../../src/components/postStatus/PostStatus";
import React from "react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";

const mockSubmitPost = jest.fn();
const mockClearPost = jest.fn();

jest.mock("../../../../src/presenter/status/PostStatusPresenter", () => {
  return {
    PostStatusPresenter: jest.fn().mockImplementation(() => {
      return {
        checkButtonStatus: (post: string, authToken: any, currentUser: any): boolean => {
          return !post || !authToken || !currentUser;
        },
        submitPost: mockSubmitPost,
        clearPost: mockClearPost
      };
    })
  };
});

jest.mock("../../../../src/components/userInfo/UserInfoHook", () => {
  return {
    __esModule: true,
    default: () => ({
      currentUser: { name: "Test User" },
      authToken: { token: "test-token" }
    })
  };
});

jest.mock("../../../../src/components/toaster/ToastListenerHook", () => {
  return {
    __esModule: true,
    default: () => ({
      displayErrorMessage: jest.fn(),
      displayInfoMessage: jest.fn(),
      clearLastInfoMessage: jest.fn()
    })
  };
});

describe("PostStatus Component", () => {
  beforeEach(() => {
    mockSubmitPost.mockClear();
    mockClearPost.mockClear();
  });

  it("first rendered Post Status and Clear buttons are disabled", () => {
    const { postStatusButton, clearButton } = renderPostStatusAndGetElements();
    expect(postStatusButton).toBeDisabled();
    expect(clearButton).toBeDisabled();
  });

  it("enables the Post Status and Clear buttons if the post text area has text", async () => {
    const { postStatusButton, clearButton, postTextArea, user } = renderPostStatusAndGetElements();
    await user.type(postTextArea, "Test post content");
    expect(postStatusButton).toBeEnabled();
    expect(clearButton).toBeEnabled();
  });

  it("if the text area is cleared the buttons are disabled", async () => {
    const { postStatusButton, clearButton, postTextArea, user } = renderPostStatusAndGetElements();
    await user.type(postTextArea, "Test post content");
    expect(postStatusButton).toBeEnabled();
    expect(clearButton).toBeEnabled();
    await user.clear(postTextArea);
    expect(postStatusButton).toBeDisabled();
    expect(clearButton).toBeDisabled();
  });

  it("calls the presenter's submitPost method with correct parameters when Post Status button is pressed", async () => {
    const { postStatusButton, postTextArea, user } = renderPostStatusAndGetElements();
    const post = "Test post content";
    
    await user.type(postTextArea, post);
    await user.click(postStatusButton);
    
    expect(mockSubmitPost).toHaveBeenCalledWith(
      post, 
      expect.anything(), 
      expect.anything()
    );
  });
});

const renderPostStatus = () => {
  return render(<PostStatus />);
};

const renderPostStatusAndGetElements = () => {
  const user = userEvent.setup();
  renderPostStatus();
  
  const postStatusButton = screen.getByRole("button", { name: /Post Status/i });
  const clearButton = screen.getByRole("button", { name: /Clear/i });
  const postTextArea = screen.getByPlaceholderText("What's on your mind?");
  
  return { postStatusButton, clearButton, postTextArea, user };
};