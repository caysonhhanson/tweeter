import { AuthToken } from "tweeter-shared";

export interface AuthTokenDAO {
  /**
   * Creates a new authentication token for a user
   * @param userAlias - The alias of the user
   * @returns The token string and the AuthToken object
   */
  createToken(userAlias: string): Promise<AuthToken>;

  /**
   * Validates if a token is valid and still active
   * @param token - The token string to validate
   * @returns True if valid, false otherwise
   */
  validateToken(token: string): Promise<boolean>;

  /**
   * Deletes a token (for logout)
   * @param token - The token string to delete
   */
  deleteToken(token: string): Promise<void>;


  /**
 * Gets the details for a token
 * @param token - The token string
 * @returns The token details including userAlias
 */
  getTokenDetails(token: string): Promise<any>;
}