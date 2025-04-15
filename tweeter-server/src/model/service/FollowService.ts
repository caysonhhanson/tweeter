import { User, UserDTO } from "tweeter-shared";
import { DAOFactory } from "../factory/DAOFactory";

export class FollowService {
  private daoFactory: DAOFactory;

  constructor(daoFactory: DAOFactory) {
    this.daoFactory = daoFactory;
  }

  public async loadMoreFollowers(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: UserDTO | null
  ): Promise<[UserDTO[], boolean]> {
    // Validate token
    const authTokenDAO = this.daoFactory.getAuthTokenDAO();
    const tokenValid = await authTokenDAO.validateToken(token);
    
    if (!tokenValid) {
      throw new Error("Invalid or expired token");
    }
    
    // Convert the DTO to a domain object if it's not null
    const lastUser = User.fromDTO(lastItem);
    
    // Get the page of followers
    const followDAO = this.daoFactory.getFollowDAO();
    const [users, hasMore] = await followDAO.getFollowers(userAlias, pageSize, lastUser);
    
    // Convert the domain objects to DTOs
    const dtos = users.map(user => user.dto);
    
    return [dtos, hasMore];
  }

  public async loadMoreFollowees(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: UserDTO | null
  ): Promise<[UserDTO[], boolean]> {
    // Validate token
    const authTokenDAO = this.daoFactory.getAuthTokenDAO();
    const tokenValid = await authTokenDAO.validateToken(token);
    
    if (!tokenValid) {
      throw new Error("Invalid or expired token");
    }
    
    // Convert the DTO to a domain object if it's not null
    const lastUser = User.fromDTO(lastItem);
    
    // Get the page of followees
    const followDAO = this.daoFactory.getFollowDAO();
    const [users, hasMore] = await followDAO.getFollowees(userAlias, pageSize, lastUser);
    
    // Convert the domain objects to DTOs
    const dtos = users.map(user => user.dto);
    
    return [dtos, hasMore];
  }
  
  public async getFollowerCount(token: string, userAlias: string): Promise<number> {
    // Validate token
    const authTokenDAO = this.daoFactory.getAuthTokenDAO();
    const tokenValid = await authTokenDAO.validateToken(token);
    
    if (!tokenValid) {
      throw new Error("Invalid or expired token");
    }
    
    const followDAO = this.daoFactory.getFollowDAO();
    return followDAO.getFollowerCount(userAlias);
  }
  
  public async getFolloweeCount(token: string, userAlias: string): Promise<number> {
    // Validate token
    const authTokenDAO = this.daoFactory.getAuthTokenDAO();
    const tokenValid = await authTokenDAO.validateToken(token);
    
    if (!tokenValid) {
      throw new Error("Invalid or expired token");
    }
    
    const followDAO = this.daoFactory.getFollowDAO();
    return followDAO.getFolloweeCount(userAlias);
  }
  
  public async isFollower(
    token: string, 
    followerDTO: UserDTO, 
    followeeDTO: UserDTO
  ): Promise<boolean> {
    // Validate token
    const authTokenDAO = this.daoFactory.getAuthTokenDAO();
    const tokenValid = await authTokenDAO.validateToken(token);
    
    if (!tokenValid) {
      throw new Error("Invalid or expired token");
    }
    
    const follower = User.fromDTO(followerDTO)!;
    const followee = User.fromDTO(followeeDTO)!;
    
    const followDAO = this.daoFactory.getFollowDAO();
    return followDAO.isFollower(follower.alias, followee.alias);
  }
  
  public async follow(token: string, followeeDTO: UserDTO): Promise<[number, number]> {
    // Validate token
    const authTokenDAO = this.daoFactory.getAuthTokenDAO();
    const tokenValid = await authTokenDAO.validateToken(token);
    
    if (!tokenValid) {
      throw new Error("Invalid or expired token");
    }
    
    // Get the user alias from the token
    const tokenItem = await authTokenDAO.getTokenDetails(token);
    const followerAlias = tokenItem.userAlias;
    
    const followee = User.fromDTO(followeeDTO)!;
    
    const followDAO = this.daoFactory.getFollowDAO();
    return followDAO.follow(followerAlias, followee.alias);
  }
  
  public async unfollow(token: string, followeeDTO: UserDTO): Promise<[number, number]> {
    // Validate token
    const authTokenDAO = this.daoFactory.getAuthTokenDAO();
    const tokenValid = await authTokenDAO.validateToken(token);
    
    if (!tokenValid) {
      throw new Error("Invalid or expired token");
    }
    
    // Get the user alias from the token
    const tokenItem = await authTokenDAO.getTokenDetails(token);
    const followerAlias = tokenItem.userAlias;
    
    const followee = User.fromDTO(followeeDTO)!;
    
    const followDAO = this.daoFactory.getFollowDAO();
    return followDAO.unfollow(followerAlias, followee.alias);
  }
}