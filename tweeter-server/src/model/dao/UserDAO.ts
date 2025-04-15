import { User } from "tweeter-shared";

export interface UserDAO {
  /**
   * Gets a user by alias
   * @param alias - The alias of the user
   * @returns The user if found, null otherwise
   */
  getUser(alias: string): Promise<User | null>;

  /**
   * Creates a new user
   * @param firstName - User's first name
   * @param lastName - User's last name
   * @param alias - User's alias (username)
   * @param password - User's password (plain text, to be hashed by DAO)
   * @param imageUrl - URL to user's profile image
   * @returns The created user
   */
  createUser(
    firstName: string,
    lastName: string,
    alias: string,
    password: string,
    imageUrl: string
  ): Promise<User>;

  /**
   * Validates user credentials
   * @param alias - User's alias
   * @param password - User's password (plain text)
   * @returns True if credentials are valid
   */
  validateCredentials(alias: string, password: string): Promise<boolean>;
}