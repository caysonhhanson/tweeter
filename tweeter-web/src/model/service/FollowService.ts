import { AuthToken, User } from "tweeter-shared";
import { ServerFacade } from "../net/ServerFacade";

export class FollowService {
  private serverFacade: ServerFacade;
  
  constructor() {
    this.serverFacade = new ServerFacade();
  }

  public async loadMoreFollowers(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: User | null
  ): Promise<[User[], boolean]> {
    return this.serverFacade.getMoreFollowers(authToken, userAlias, pageSize, lastItem);
  }

  public async loadMoreFollowees(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: User | null
  ): Promise<[User[], boolean]> {
    return this.serverFacade.getMoreFollowees(authToken, userAlias, pageSize, lastItem);
  }

  public async getFollowerCount(
    authToken: AuthToken,
    user: User
  ): Promise<number> {
    return this.serverFacade.getFollowerCount(authToken, user);
  }

  public async getFolloweeCount(
    authToken: AuthToken,
    user: User
  ): Promise<number> {
    return this.serverFacade.getFolloweeCount(authToken, user);
  }

  public async isFollower(
    authToken: AuthToken,
    follower: User,
    followee: User
  ): Promise<boolean> {
    return this.serverFacade.getIsFollowerStatus(authToken, follower, followee);
  }

  public async follow(
    authToken: AuthToken,
    followee: User
  ): Promise<[number, number]> {
    return this.serverFacade.follow(authToken, followee);
  }

  public async unfollow(
    authToken: AuthToken,
    followee: User
  ): Promise<[number, number]> {
    return this.serverFacade.unfollow(authToken, followee);
  }
}