
import { AuthToken, Status } from "tweeter-shared";
import { StatusItemPresenter} from "./StatusItemPresenter";
import { PAGE_SIZE } from "../PagedItemPresenter";

export class StoryPresenter extends StatusItemPresenter {
  protected getItemDescription(): string {
    return "load story items";
  }

  protected getMoreItems(
    authToken: AuthToken, 
    user: string
  ): Promise<[Status[], boolean]> {
    return this.service.loadMoreStoryItems(
      authToken,
      user,
      PAGE_SIZE,
      this.lastItem
    );
  }
  
  // Add a method to specifically reload data when status updates occur
  public async reloadData(authToken: AuthToken, userAlias: string): Promise<void> {
    // Reset pagination
    this.reset();
    // Load new data
    await this.loadMoreItems(authToken, userAlias);
  }
}