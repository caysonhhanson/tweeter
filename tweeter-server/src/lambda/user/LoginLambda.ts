import { LoginRequest, LoginResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { DAOFactory } from "../../model/factory/DAOFactory";
import { DynamoDBDAOFactory } from "../../model/factory/DynamoDBDAOFactory";

const daoFactory: DAOFactory = new DynamoDBDAOFactory();

export const handler = async (request: LoginRequest): Promise<LoginResponse> => {
  try {
    const userService = new UserService(daoFactory);
    
    const [userDTO, token] = await userService.login(
      request.alias,
      request.password
    );
    
    return {
      success: true,
      message: null,
      user: userDTO,
      token
    };
  } catch (error) {
    console.error("Error in LoginLambda:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown error occurred",
      user: null,
      token: null
    };
  }
};