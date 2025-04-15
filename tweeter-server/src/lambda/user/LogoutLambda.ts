import { LogoutRequest, LogoutResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { DAOFactory } from "../../model/factory/DAOFactory";
import { DynamoDBDAOFactory } from "../../model/factory/DynamoDBDAOFactory";

const daoFactory: DAOFactory = new DynamoDBDAOFactory();

export const handler = async (request: LogoutRequest): Promise<LogoutResponse> => {
  try {
    const userService = new UserService(daoFactory);
    
    await userService.logout(request.token);
    
    return {
      success: true,
      message: null
    };
  } catch (error) {
    console.error("Error in LogoutLambda:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown error occurred"
    };
  }
};