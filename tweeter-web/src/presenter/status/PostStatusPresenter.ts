import { AuthToken, Status, User } from "tweeter-shared";
import { StatusService } from "../../model/service/StatusService";

export interface PostStatusView {
  displayInfoMessage: (message: string, duration: number) => void;
  displayErrorMessage: (message: string) => void;
  clearLastInfoMessage: () => void;
  setIsLoading: (isLoading: boolean) => void;
  setPost: (post: string) => void;
  onStatusPosted?: () => void; // Callback for when a status is posted
}

export class PostStatusPresenter {
  private view: PostStatusView;
  private statusService: StatusService;

  constructor(view: PostStatusView) {
    this.view = view;
    this.statusService = new StatusService();
  }

  public async submitPost(post: string, currentUser: User, authToken: AuthToken) {
    try {
      this.view.setIsLoading(true);
      this.view.displayInfoMessage("Posting status...", 0);

      const status = new Status(post, currentUser, Date.now());
      await this.statusService.postStatus(authToken, status);

      this.view.clearLastInfoMessage();
      this.view.setPost("");
      this.view.displayInfoMessage("Status posted!", 2000);
      
      // Notify view that status was posted successfully
      if (this.view.onStatusPosted) {
        this.view.onStatusPosted();
      }
    } catch (error) {
      this.view.displayErrorMessage(
        `Failed to post the status because of exception: ${error}`
      );
      this.view.clearLastInfoMessage();
    } finally {
      this.view.setIsLoading(false);
    }
  }

  public clearPost() {
    this.view.setPost("");
  }

  public checkButtonStatus(post: string, authToken: AuthToken | null, currentUser: User | null): boolean {
    return !post.trim() || !authToken || !currentUser;
  }
}