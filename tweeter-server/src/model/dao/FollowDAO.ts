import { User } from "tweeter-shared";

export interface FollowDAO {
  /**
   * Gets the followers for a user with pagination
   * @param userAlias - The alias of the user
   * @param limit - Maximum number of followers to return
   * @param lastFollower - The last follower from previous page, null for first page
   * @returns Array of followers and a boolean indicating if there are more followers
   */
  getFollowers(userAlias: string, limit: number, lastFollower: User | null): Promise<[User[], boolean]>;

  /**
   * Gets the followees for a user with pagination
   * @param userAlias - The alias of the user
   * @param limit - Maximum number of followees to return
   * @param lastFollowee - The last followee from previous page, null for first page
   * @returns Array of followees and a boolean indicating if there are more followees
   */
  getFollowees(userAlias: string, limit: number, lastFollowee: User | null): Promise<[User[], boolean]>;

  /**
   * Gets the follower count for a user
   * @param userAlias - The alias of the user
   * @returns Number of followers
   */
  getFollowerCount(userAlias: string): Promise<number>;

  /**
   * Gets the followee count for a user
   * @param userAlias - The alias of the user
   * @returns Number of followees
   */
  getFolloweeCount(userAlias: string): Promise<number>;

  /**
   * Checks if a user is following another user
   * @param followerAlias - The alias of the potential follower
   * @param followeeAlias - The alias of the potential followee
   * @returns True if follower is following followee
   */
  isFollower(followerAlias: string, followeeAlias: string): Promise<boolean>;

  /**
   * Makes a user follow another user
   * @param followerAlias - The alias of the follower
   * @param followeeAlias - The alias of the followee
   * @returns Updated counts [followerCount, followeeCount]
   */
  follow(followerAlias: string, followeeAlias: string): Promise<[number, number]>;

  /**
   * Makes a user unfollow another user
   * @param followerAlias - The alias of the follower
   * @param followeeAlias - The alias of the followee
   * @returns Updated counts [followerCount, followeeCount]
   */
  unfollow(followerAlias: string, followeeAlias: string): Promise<[number, number]>;
}