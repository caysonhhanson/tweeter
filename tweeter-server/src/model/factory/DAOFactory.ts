import { AuthTokenDAO, FollowDAO, StatusDAO, UserDAO, ImageDAO } from "../dao";

export interface DAOFactory {
  /**
   * Gets an implementation of AuthTokenDAO
   */
  getAuthTokenDAO(): AuthTokenDAO;
  
  /**
   * Gets an implementation of FollowDAO
   */
  getFollowDAO(): FollowDAO;
  
  /**
   * Gets an implementation of StatusDAO
   */
  getStatusDAO(): StatusDAO;
  
  /**
   * Gets an implementation of UserDAO
   */
  getUserDAO(): UserDAO;
  
  /**
   * Gets an implementation of ImageDAO
   */
  getImageDAO(): ImageDAO;
}