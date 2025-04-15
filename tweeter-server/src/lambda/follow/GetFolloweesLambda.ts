import { PagedUserRequest, PagedUserResponse } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { DAOFactory } from "../../model/factory/DAOFactory";
import { DynamoDBDAOFactory } from "../../model/factory/DynamoDBDAOFactory";

const daoFactory: DAOFactory = new DynamoDBDAOFactory();

export const handler = async (request: PagedUserRequest): Promise<PagedUserResponse> => {
  try {
    const followService = new FollowService(daoFactory);
    
    const [items, hasMore] = await followService.loadMoreFollowees(
      request.token,
      request.userAlias,
      request.pageSize,
      request.lastItem
    );
    
    return {
      success: true,
      message: null,
      items,
      hasMore
    };
  } catch (error) {
    console.error("Error in GetFolloweesLambda:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown error occurred",
      items: null,
      hasMore: false
    };
  }
};