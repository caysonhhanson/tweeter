import { AuthToken, Status, User } from "tweeter-shared";
import { PostStatusPresenter, PostStatusView } from "../../src/presenter/status/PostStatusPresenter";
import { anything, capture, instance, mock, verify, when } from "@typestrong/ts-mockito";
import { StatusService } from "../../src/model/service/StatusService";

describe("PostStatusPresenter", () => {
    let mockPostStatusView: PostStatusView;
    let postStatusPresenter: PostStatusPresenter;
    let mockStatusService: StatusService;

    const testPost = "I like chicken";
    const mockUser = new User("Willie", "Mixon", "@chicken.com", "");
    const authToken = new AuthToken("abc123", Date.now());

    beforeEach(() => {
        mockPostStatusView = mock<PostStatusView>();
        const mockPostStatusViewInstance = instance(mockPostStatusView);
        
        mockStatusService = mock<StatusService>();
        const mockStatusServiceInstance = instance(mockStatusService);
        
        postStatusPresenter = new PostStatusPresenter(mockPostStatusViewInstance);
        
        (postStatusPresenter as any).statusService = mockStatusServiceInstance;
    });

    it("tells the view to display a posting status message", async () => {
        await postStatusPresenter.submitPost(testPost, mockUser, authToken);
        verify(mockPostStatusView.displayInfoMessage("Posting status...", 0)).once();
    });

    it("calls postStatus on the status service with the correct status and auth token", async () => {
        await postStatusPresenter.submitPost(testPost, mockUser, authToken);
        verify(mockStatusService.postStatus(authToken, anything())).once();
    });

    it("presenter tells the view to clear the last info message, clear the post, and display a status posted message", async () => {
        await postStatusPresenter.submitPost(testPost, mockUser, authToken);

        verify(mockPostStatusView.displayErrorMessage(anything())).never();
        
        verify(mockPostStatusView.clearLastInfoMessage()).once();
        verify(mockPostStatusView.setPost("")).once();
        verify(mockPostStatusView.displayInfoMessage("Status posted!", 2000)).once();
    });

    it("the presenter tells the view to display an error message and clear the last info message but not clear the post", async () => {
        const error = new Error("An error occured");
        when(mockStatusService.postStatus(authToken, anything())).thenThrow(error);

        await postStatusPresenter.submitPost(testPost, mockUser, authToken);

        verify(mockPostStatusView.displayErrorMessage("Failed to post the status because of exception: " + error)).once();
        verify(mockPostStatusView.clearLastInfoMessage()).once();
        
        verify(mockPostStatusView.setPost("")).never();
        verify(mockPostStatusView.displayInfoMessage("Status posted!", 2000)).never();
    });
});