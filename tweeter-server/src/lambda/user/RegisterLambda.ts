import { RegisterRequest, RegisterResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { DAOFactory } from "../../model/factory/DAOFactory";
import { DynamoDBDAOFactory } from "../../model/factory/DynamoDBDAOFactory";

const daoFactory: DAOFactory = new DynamoDBDAOFactory();

export const handler = async (request: RegisterRequest): Promise<RegisterResponse> => {
  console.log("Register Lambda started");
  try {
    console.log("Creating DAO factory");
    const daoFactory: DAOFactory = new DynamoDBDAOFactory();
    
    console.log("Creating user service");
    const userService = new UserService(daoFactory);
    
    console.log("Calling register method with:", { 
      firstName: request.firstName,
      lastName: request.lastName,
      alias: request.alias,
      imageFileExtension: request.imageFileExtension
    });
    
    let imageBytes: Uint8Array | undefined;
    if (request.imageBytes) {
      const buffer = Buffer.from(request.imageBytes, 'base64');
      imageBytes = new Uint8Array(buffer);
    }
    
    const [userDTO, token] = await userService.register(
      request.firstName,
      request.lastName,
      request.alias,
      request.password,
      request.imageFileExtension,
      imageBytes
    );
    
    console.log("Registration successful");
    
    return {
      success: true,
      message: null,
      user: userDTO,
      token
    };
  } catch (error) {
    console.error("Error in RegisterLambda:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown error occurred",
      user: null,
      token: null
    };
  }
};