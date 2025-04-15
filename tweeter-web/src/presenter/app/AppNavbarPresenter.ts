import { AuthToken } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";

export interface AppNavbarPresenterView {
  displayInfoMessage: (message: string, duration: number) => void;
  displayErrorMessage: (message: string) => void;
  clearLastInfoMessage: () => void;
  clearUserInfo: () => void;
}

export class AppNavbarPresenter {
  private view: AppNavbarPresenterView;
  private _userService: UserService;

  public constructor(view: AppNavbarPresenterView) {
    this.view = view;
    this._userService = new UserService();
  }

  public get userService() {
    return this._userService;
  }

  public async logout(authToken: AuthToken): Promise<void> {
    this.view.displayInfoMessage("Logging Out...", 0);

    try {
      await this._userService.logout(authToken);

      this.view.clearLastInfoMessage();
      this.view.clearUserInfo();
    } catch (error) {
      this.view.displayErrorMessage(
        `Failed to log user out because of exception: ${(error as Error).message}`
      );
    }
  }
}