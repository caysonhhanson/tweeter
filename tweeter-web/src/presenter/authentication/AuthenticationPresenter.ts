import { AuthToken, User } from "tweeter-shared";
import { LoadingMessagePresenter, LoadingView, MessageView } from "../Presenter";
import { UserService } from "../../model/service/UserService";

export interface NavigationView {
  navigateToPage: (url: string) => void;
}

export interface UserInfoView {
  updateUserInfo: (
    currentUser: User,
    displayedUser: User | null,
    authToken: AuthToken,
    remember: boolean
  ) => void;
}

export interface AuthenticationView extends LoadingView, MessageView, NavigationView, UserInfoView {}

export abstract class AuthenticationPresenter<V extends AuthenticationView> extends LoadingMessagePresenter<V> {
  protected userService: UserService;

  constructor(view: V) {
    super(view);
    this.userService = new UserService();
  }

  protected async performAuthentication(
    authOperation: () => Promise<[User, AuthToken]>,
    rememberMe: boolean,
    navigationTarget?: string
  ): Promise<void> {
    await this.doLoadingMessageOperation(
      async () => {
        const [user, authToken] = await authOperation();
        this.view.updateUserInfo(user, user, authToken, rememberMe);
        this.view.navigateToPage(navigationTarget || "/");
      },
      "Authenticating...",
      "Authentication successful!"
    );
  }
}