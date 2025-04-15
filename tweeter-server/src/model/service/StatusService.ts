import { Status, User, UserDTO, StatusDTO } from "tweeter-shared";
import { DAOFactory } from "../factory/DAOFactory";

export class StatusService {
  private daoFactory: DAOFactory;

  constructor(daoFactory: DAOFactory) {
    this.daoFactory = daoFactory;
  }

  public async loadMoreFeedItems(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: StatusDTO | null
  ): Promise<[StatusDTO[], boolean]> {
    // Validate token
    const authTokenDAO = this.daoFactory.getAuthTokenDAO();
    const tokenValid = await authTokenDAO.validateToken(token);
    
    if (!tokenValid) {
      throw new Error("Invalid or expired token");
    }
    
    // Convert the DTO to a domain object if it's not null
    const lastStatus = lastItem ? 
      new Status(lastItem.post, User.fromDTO(lastItem.user)!, lastItem.timestamp) : 
      null;
    
    // Get the page of statuses from the feed
    const statusDAO = this.daoFactory.getStatusDAO();
    const [statuses, hasMore] = await statusDAO.getFeed(userAlias, pageSize, lastStatus);
    
    // Convert the domain objects to DTOs
    const dtos = statuses.map(status => status.dto);
    
    return [dtos, hasMore];
  }

  public async loadMoreStoryItems(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: StatusDTO | null
  ): Promise<[StatusDTO[], boolean]> {
    // Validate token
    const authTokenDAO = this.daoFactory.getAuthTokenDAO();
    const tokenValid = await authTokenDAO.validateToken(token);
    
    if (!tokenValid) {
      throw new Error("Invalid or expired token");
    }
    
    // Convert the DTO to a domain object if it's not null
    const lastStatus = lastItem ? 
      new Status(lastItem.post, User.fromDTO(lastItem.user)!, lastItem.timestamp) : 
      null;
    
    // Get the page of statuses from the story
    const statusDAO = this.daoFactory.getStatusDAO();
    const [statuses, hasMore] = await statusDAO.getStory(userAlias, pageSize, lastStatus);
    
    // Convert the domain objects to DTOs
    const dtos = statuses.map(status => status.dto);
    
    return [dtos, hasMore];
  }

  public async postStatus(
    token: string,
    post: string,
    userDTO: UserDTO,
    timestamp: number
  ): Promise<void> {
    // Validate token
    const authTokenDAO = this.daoFactory.getAuthTokenDAO();
    const tokenValid = await authTokenDAO.validateToken(token);
    
    if (!tokenValid) {
      throw new Error("Invalid or expired token");
    }
    
    // Get user details
    const user = User.fromDTO(userDTO)!;
    
    // Create status and post it to the user's story
    const status = new Status(post, user, timestamp);
    const statusDAO = this.daoFactory.getStatusDAO();
    await statusDAO.postStatus(status);
    
    // Explicitly return so the presenter can trigger the update
    return;
  }
}