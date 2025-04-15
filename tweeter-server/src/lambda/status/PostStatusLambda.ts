import { PostStatusRequest, PostStatusResponse } from "tweeter-shared";
import { StatusService } from "../../model/service/StatusService";
import { DAOFactory } from "../../model/factory/DAOFactory";
import { DynamoDBDAOFactory } from "../../model/factory/DynamoDBDAOFactory";

// Create a DAO factory instance
const daoFactory: DAOFactory = new DynamoDBDAOFactory();

export const handler = async (request: PostStatusRequest): Promise<PostStatusResponse> => {
  try {
    console.log("PostStatusLambda: Received request to post status");
    
    // Create the service with the factory
    const statusService = new StatusService(daoFactory);
    
    // Start performance measurement
    const startTime = Date.now();
    
    await statusService.postStatus(
      request.token,
      request.post,
      request.user,
      request.timestamp
    );
    
    // End performance measurement
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`PostStatusLambda: Status posted successfully in ${duration}ms`);
    
    return {
      success: true,
      message: null
    };
  } catch (error) {
    console.error("Error in PostStatusLambda:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown error occurred"
    };
  }
};