import { User, UserDTO, AuthToken } from "tweeter-shared";
import { DAOFactory } from "../factory/DAOFactory";

export class UserService {
  private daoFactory: DAOFactory;

  constructor(daoFactory: DAOFactory) {
    this.daoFactory = daoFactory;
  }

  public async login(
    alias: string,
    password: string
  ): Promise<[UserDTO, string]> {
    const userDAO = this.daoFactory.getUserDAO();
    const authTokenDAO = this.daoFactory.getAuthTokenDAO();
    
    // Validate credentials
    const credentialsValid = await userDAO.validateCredentials(alias, password);
    if (!credentialsValid) {
      throw new Error("Invalid credentials");
    }
    
    // Get user
    const user = await userDAO.getUser(alias);
    if (!user) {
      throw new Error("User not found");
    }
    
    // Create auth token
    const authToken = await authTokenDAO.createToken(alias);
    
    // Return DTO and token
    return [user.dto, authToken.token];
  }
  
  public async register(
    firstName: string,
    lastName: string,
    alias: string,
    password: string,
    imageFileExtension: string,
    imageBytes?: Uint8Array
  ): Promise<[UserDTO, string]> {
    const userDAO = this.daoFactory.getUserDAO();
    const authTokenDAO = this.daoFactory.getAuthTokenDAO();
    const imageDAO = this.daoFactory.getImageDAO();
    
    let imageUrl = "";
    
    // Upload image if provided
    if (imageBytes && imageBytes.length > 0 && imageFileExtension) {
      try {
        imageUrl = await imageDAO.uploadImage(imageBytes, imageFileExtension);
        console.log("Image uploaded successfully:", imageUrl);
      } catch (error) {
        console.error("Error uploading image:", error);
        // Default image if upload fails
        imageUrl = "https://faculty.cs.byu.edu/~jwilkerson/cs340/tweeter/images/donald_duck.png";
      }
    } else {
      // Default image if no image provided
      imageUrl = "https://faculty.cs.byu.edu/~jwilkerson/cs340/tweeter/images/donald_duck.png";
    }
    
    // Create user with the image URL
    const user = await userDAO.createUser(firstName, lastName, alias, password, imageUrl);
    
    // Create auth token
    const authToken = await authTokenDAO.createToken(alias);
    
    // Return DTO and token
    return [user.dto, authToken.token];
  }
  
  public async logout(token: string): Promise<void> {
    const authTokenDAO = this.daoFactory.getAuthTokenDAO();
    await authTokenDAO.deleteToken(token);
  }
  
  public async getUser(token: string, alias: string): Promise<UserDTO | null> {
    // Validate the token first
    const authTokenDAO = this.daoFactory.getAuthTokenDAO();
    const tokenValid = await authTokenDAO.validateToken(token);
    
    if (!tokenValid) {
      throw new Error("Invalid or expired token");
    }
    
    // Get the user
    const userDAO = this.daoFactory.getUserDAO();
    const user = await userDAO.getUser(alias);
    
    return user ? user.dto : null;
  }
}