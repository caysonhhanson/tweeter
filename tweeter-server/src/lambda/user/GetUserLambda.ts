import { GetUserRequest, GetUserResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { DAOFactory } from "../../model/factory/DAOFactory";
import { DynamoDBDAOFactory } from "../../model/factory/DynamoDBDAOFactory";

const daoFactory: DAOFactory = new DynamoDBDAOFactory();

export const handler = async (request: GetUserRequest): Promise<GetUserResponse> => {
  try {
    const userService = new UserService(daoFactory);
    
    const userDTO = await userService.getUser(request.token, request.alias);
    
    return {
      success: true,
      message: null,
      user: userDTO
    };
  } catch (error) {
    console.error("Error in GetUserLambda:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown error occurred",
      user: null
    };
  }
};