import { DAOFactory } from "./DAOFactory";
import { AuthTokenDAO, FollowDAO, StatusDAO, UserDAO, ImageDAO } from "../dao";
import { 
  DynamoDBAuthTokenDAO, 
  DynamoDBFollowDAO, 
  DynamoDBStatusDAO, 
  DynamoDBUserDAO 
} from "../dao-implementation/dynamodb";
import { S3ImageDAO } from "../dao-implementation/s3/S3ImageDAO";

export class DynamoDBDAOFactory implements DAOFactory {
  getAuthTokenDAO(): AuthTokenDAO {
    return new DynamoDBAuthTokenDAO();
  }
  
  getFollowDAO(): FollowDAO {
    return new DynamoDBFollowDAO();
  }
  
  getStatusDAO(): StatusDAO {
    return new DynamoDBStatusDAO();
  }
  
  getUserDAO(): UserDAO {
    return new DynamoDBUserDAO();
  }
  
  getImageDAO(): ImageDAO {
    return new S3ImageDAO();
  }
}