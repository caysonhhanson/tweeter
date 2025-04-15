import { GetFollowCountRequest, GetFollowCountResponse } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { DAOFactory } from "../../model/factory/DAOFactory";
import { DynamoDBDAOFactory } from "../../model/factory/DynamoDBDAOFactory";


const daoFactory: DAOFactory = new DynamoDBDAOFactory();

export const handler = async (request: GetFollowCountRequest): Promise<GetFollowCountResponse> => {
  try {
    const followService = new FollowService(daoFactory);
    
    const count = await followService.getFollowerCount(request.token, request.userAlias);
    
    return {
      success: true,
      message: null,
      count
    };
  } catch (error) {
    console.error("Error in GetFollowerCountLambda:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown error occurred",
      count: 0
    };
  }
};