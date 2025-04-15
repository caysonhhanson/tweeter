import { UnfollowRequest, UnfollowResponse } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { DAOFactory } from "../../model/factory/DAOFactory";
import { DynamoDBDAOFactory } from "../../model/factory/DynamoDBDAOFactory";

const daoFactory: DAOFactory = new DynamoDBDAOFactory();

export const handler = async (request: UnfollowRequest): Promise<UnfollowResponse> => {
  try {
    const followService = new FollowService(daoFactory);
    
    const [followerCount, followeeCount] = await followService.unfollow(
      request.token,
      request.followee
    );
    
    return {
      success: true,
      message: null,
      followerCount,
      followeeCount
    };
  } catch (error) {
    console.error("Error in UnfollowLambda:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown error occurred",
      followerCount: 0,
      followeeCount: 0
    };
  }
};