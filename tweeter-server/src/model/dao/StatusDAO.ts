import { Status } from "tweeter-shared";

export interface StatusDAO {
  /**
   * Posts a new status
   * @param status - The status to post
   */
  postStatus(status: Status): Promise<void>;

  /**
   * Gets the feed for a user with pagination
   * @param userAlias - The alias of the user
   * @param limit - Maximum number of statuses to return
   * @param lastStatus - The last status from previous page, null for first page
   * @returns Array of statuses and a boolean indicating if there are more statuses
   */
  getFeed(userAlias: string, limit: number, lastStatus: Status | null): Promise<[Status[], boolean]>;

  /**
   * Gets the story (user's own posts) for a user with pagination
   * @param userAlias - The alias of the user
   * @param limit - Maximum number of statuses to return
   * @param lastStatus - The last status from previous page, null for first page
   * @returns Array of statuses and a boolean indicating if there are more statuses
   */
  getStory(userAlias: string, limit: number, lastStatus: Status | null): Promise<[Status[], boolean]>;
}