import { AuthToken } from "tweeter-shared";
import { AuthTokenDAO } from "../../dao/AuthTokenDAO";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { 
  DynamoDBDocumentClient, 
  PutCommand, 
  GetCommand, 
  DeleteCommand 
} from "@aws-sdk/lib-dynamodb";
import { v4 as uuidv4 } from "uuid";

export class DynamoDBAuthTokenDAO implements AuthTokenDAO {
  private readonly client: DynamoDBDocumentClient;
  private readonly tableName = "AuthTokens";
  // Timeout for tokens in milliseconds (e.g., 2 hours)
  private readonly tokenTimeout = 2 * 60 * 60 * 1000; 

  constructor() {
    const dynamoDbClient = new DynamoDBClient({ region: "us-east-1" });
    this.client = DynamoDBDocumentClient.from(dynamoDbClient);
  }

  async createToken(userAlias: string): Promise<AuthToken> {
    const tokenString = uuidv4();
    const timestamp = Date.now();
    const authToken = new AuthToken(tokenString, timestamp);

    const params = {
      TableName: this.tableName,
      Item: {
        token: tokenString,
        userAlias: userAlias,
        timestamp: timestamp
      }
    };

    await this.client.send(new PutCommand(params));
    return authToken;
  }

  async validateToken(token: string): Promise<boolean> {
    const params = {
      TableName: this.tableName,
      Key: {
        token: token
      }
    };

    const result = await this.client.send(new GetCommand(params));
    
    if (!result.Item) {
      return false;
    }
    
    const timestamp = result.Item.timestamp;
    const currentTime = Date.now();
    
    // Check if token has expired
    return (currentTime - timestamp) <= this.tokenTimeout;
  }

  async deleteToken(token: string): Promise<void> {
    const params = {
      TableName: this.tableName,
      Key: {
        token: token
      }
    };

    await this.client.send(new DeleteCommand(params));
  }

  async getTokenDetails(token: string): Promise<any> {
    const params = {
      TableName: this.tableName,
      Key: {
        token: token
      }
    };
  
    const result = await this.client.send(new GetCommand(params));
    
    if (!result.Item) {
      throw new Error("Token not found");
    }
    
    return result.Item;
  }
}