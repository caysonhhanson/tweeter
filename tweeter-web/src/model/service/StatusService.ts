import { AuthToken, Status } from "tweeter-shared";
import { ServerFacade } from "../net/ServerFacade";

export class StatusService {
  private serverFacade: ServerFacade;
  
  constructor() {
    this.serverFacade = new ServerFacade();
  }

  public async loadMoreFeedItems(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: Status | null
  ): Promise<[Status[], boolean]> {
    return this.serverFacade.getMoreFeedItems(authToken, userAlias, pageSize, lastItem);
  }

  public async loadMoreStoryItems(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: Status | null
  ): Promise<[Status[], boolean]> {
    return this.serverFacade.getMoreStoryItems(authToken, userAlias, pageSize, lastItem);
  }

  public async postStatus(
    authToken: AuthToken,
    newStatus: Status
  ): Promise<void> {
    return this.serverFacade.postStatus(authToken, newStatus);
  }
}