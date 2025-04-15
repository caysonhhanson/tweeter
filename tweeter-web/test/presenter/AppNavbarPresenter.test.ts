import {AppNavbarPresenter, AppNavbarPresenterView} from "../../src/presenter/app/AppNavbarPresenter";
import { anything, capture, instance, mock, spy, verify, when} from "@typestrong/ts-mockito";
import { UserService } from "../../src/model/service/UserService";
import { AuthToken } from "tweeter-shared";

describe("AppNavbarPresenter", () => {
    let mockAppNavbarPresenterView: AppNavbarPresenterView;
    let appNavBarPresenter: AppNavbarPresenter;
    let mockUserService: UserService;

    const authToken = new AuthToken("abc123", Date.now());

    beforeEach(() => {
        mockAppNavbarPresenterView = mock<AppNavbarPresenterView>();
        const mockAppNavbarPresenterViewInstance = instance(mockAppNavbarPresenterView);
        
        mockUserService = mock<UserService>();
        const mockUserServiceInstance = instance(mockUserService);
        
        appNavBarPresenter = new AppNavbarPresenter(mockAppNavbarPresenterViewInstance);
        
        (appNavBarPresenter as any)._userService = mockUserServiceInstance;
      });

    it("tells the view to display a logging out message", async () => {
        await appNavBarPresenter.logout(authToken);
        verify(mockAppNavbarPresenterView.displayInfoMessage("Logging Out...", 0)).once();
    });

    it("calls logout on the user service with the correct authToken", async () => {
        await appNavBarPresenter.logout(authToken);
        verify(mockUserService.logout(authToken)).once();

//        let[capturedAuthToken] = capture(mockUserService.logout).last();
//        expect(capturedAuthToken).toEqual(authToken);
    });

    it("presenter tells the view to clear the last info message and clear the user info", async () => {
        await appNavBarPresenter.logout(authToken);

        verify(mockAppNavbarPresenterView.displayErrorMessage(anything())).never();

        verify(mockAppNavbarPresenterView.clearLastInfoMessage()).once();
        verify(mockAppNavbarPresenterView.clearUserInfo()).once();
    });

    it("the presenter tells the view to display an error message and does not tell it to clear the last info message or clear the user info", async () => {
        const error = new Error("An error occured");
        when(mockUserService.logout(authToken)).thenThrow(error);

        await appNavBarPresenter.logout(authToken);

        verify(mockAppNavbarPresenterView.displayErrorMessage("Failed to log user out because of exception: An error occured")).once();


        verify(mockAppNavbarPresenterView.clearLastInfoMessage()).never();
        verify(mockAppNavbarPresenterView.clearUserInfo()).never();
    })
});