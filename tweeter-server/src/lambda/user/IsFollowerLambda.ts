import { IsFollowerRequest, IsFollowerResponse } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { DAOFactory } from "../../model/factory/DAOFactory";
import { DynamoDBDAOFactory } from "../../model/factory/DynamoDBDAOFactory";


const daoFactory: DAOFactory = new DynamoDBDAOFactory();

export const handler = async (request: IsFollowerRequest): Promise<IsFollowerResponse> => {
  try {
    const followService = new FollowService(daoFactory);
    
    const isFollower = await followService.isFollower(
      request.token,
      request.follower,
      request.followee
    );
    
    return {
      success: true,
      message: null,
      isFollower
    };
  } catch (error) {
    console.error("Error in IsFollowerLambda:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown error occurred",
      isFollower: false
    };
  }
};