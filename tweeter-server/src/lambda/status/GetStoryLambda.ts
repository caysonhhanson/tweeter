import { PagedStatusRequest, PagedStatusResponse } from "tweeter-shared";
import { StatusService } from "../../model/service/StatusService";
import { DAOFactory } from "../../model/factory/DAOFactory";
import { DynamoDBDAOFactory } from "../../model/factory/DynamoDBDAOFactory";

const daoFactory: DAOFactory = new DynamoDBDAOFactory();

export const handler = async (request: PagedStatusRequest): Promise<PagedStatusResponse> => {
  try {
    const statusService = new StatusService(daoFactory);
    
    const [items, hasMore] = await statusService.loadMoreStoryItems(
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
    console.error("Error in GetStoryLambda:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown error occurred",
      items: null,
      hasMore: false
    };
  }
};