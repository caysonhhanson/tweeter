import { AuthToken, User } from "tweeter-shared";
import { LoadingMessagePresenter, LoadingView, MessageView } from "../Presenter";
import { UserService } from "../../model/service/UserService";

export interface UserInfoView extends LoadingView, MessageView {
  setIsFollower: (isFollower: boolean) => void;
  setFolloweeCount: (count: number) => void;
  setFollowerCount: (count: number) => void;
}

export class UserInfoPresenter extends LoadingMessagePresenter<UserInfoView> {
  private userService: UserService;

  constructor(view: UserInfoView) {
    super(view);
    this.userService = new UserService();
  }

  public async setIsFollowerStatus(
    authToken: AuthToken,
    currentUser: User,
    displayedUser: User
  ): Promise<void> {
    await this.doFailureReportingOperation(async () => {
      if (currentUser === displayedUser) {
        this.view.setIsFollower(false);
      } else {
        const isFollower = await this.userService.getIsFollowerStatus(
          authToken,
          currentUser,
          displayedUser
        );
        this.view.setIsFollower(isFollower);
      }
    }, "determine follower status");
  }

  public async setNumbFollowees(
    authToken: AuthToken,
    displayedUser: User
  ): Promise<void> {
    await this.doFailureReportingOperation(async () => {
      const count = await this.userService.getFolloweeCount(authToken, displayedUser);
      this.view.setFolloweeCount(count);
    }, "get followees count");
  }

  public async setNumbFollowers(
    authToken: AuthToken,
    displayedUser: User
  ): Promise<void> {
    await this.doFailureReportingOperation(async () => {
      const count = await this.userService.getFollowerCount(authToken, displayedUser);
      this.view.setFollowerCount(count);
    }, "get followers count");
  }

  public async followDisplayedUser(
    authToken: AuthToken,
    displayedUser: User
  ): Promise<void> {
    await this.doLoadingMessageOperation(
      async () => {
        const [followerCount, followeeCount] = await this.userService.follow(
          authToken,
          displayedUser
        );
        this.view.setIsFollower(true);
        this.view.setFollowerCount(followerCount);
        
        // Don't update the followee count of the displayed user when following them
        // The followeeCount from the server is for the current user, not the displayed user
        // We should fetch the displayed user's followee count separately
        await this.setNumbFollowees(authToken, displayedUser);
      },
      `Following ${displayedUser.name}...`
    );
  }

  public async unfollowDisplayedUser(
    authToken: AuthToken,
    displayedUser: User
  ): Promise<void> {
    await this.doLoadingMessageOperation(
      async () => {
        const [followerCount, followeeCount] = await this.userService.unfollow(
          authToken,
          displayedUser
        );
        this.view.setIsFollower(false);
        this.view.setFollowerCount(followerCount);
        
        // Don't update the followee count of the displayed user when unfollowing them
        // The followeeCount from the server is for the current user, not the displayed user
        // We should fetch the displayed user's followee count separately
        await this.setNumbFollowees(authToken, displayedUser);
      },
      `Unfollowing ${displayedUser.name}...`
    );
  }
}