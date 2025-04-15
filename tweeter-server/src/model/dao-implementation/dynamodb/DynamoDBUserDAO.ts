import { User } from "tweeter-shared";
import { UserDAO } from "../../dao/UserDAO";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { 
  DynamoDBDocumentClient, 
  PutCommand, 
  GetCommand 
} from "@aws-sdk/lib-dynamodb";
import * as bcrypt from 'bcryptjs';

export class DynamoDBUserDAO implements UserDAO {
  private readonly client: DynamoDBDocumentClient;
  private readonly tableName = "Users";

  constructor() {
    const dynamoDbClient = new DynamoDBClient({ region: "us-east-1" });
    this.client = DynamoDBDocumentClient.from(dynamoDbClient);
  }

  async getUser(alias: string): Promise<User | null> {
    const params = {
      TableName: this.tableName,
      Key: {
        alias: alias
      }
    };

    const result = await this.client.send(new GetCommand(params));
    
    if (!result.Item) {
      return null;
    }
    
    return new User(
      result.Item.firstName,
      result.Item.lastName,
      result.Item.alias,
      result.Item.imageUrl
    );
  }

  async createUser(
    firstName: string,
    lastName: string,
    alias: string,
    password: string,
    imageUrl: string
  ): Promise<User> {
    // Check if user already exists
    const existingUser = await this.getUser(alias);
    if (existingUser) {
      throw new Error("User with this alias already exists");
    }
    
    // Hash the password
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);
    
    const params = {
      TableName: this.tableName,
      Item: {
        alias: alias,
        firstName: firstName,
        lastName: lastName,
        hashedPassword: hashedPassword,
        imageUrl: imageUrl
      }
    };

    await this.client.send(new PutCommand(params));
    
    return new User(firstName, lastName, alias, imageUrl);
  }

  async validateCredentials(alias: string, password: string): Promise<boolean> {
    const params = {
      TableName: this.tableName,
      Key: {
        alias: alias
      }
    };

    const result = await this.client.send(new GetCommand(params));
    
    if (!result.Item) {
      return false;
    }
    
    return bcrypt.compareSync(password, result.Item.hashedPassword);
  }
}