import { Status, User } from "tweeter-shared";
import { StatusDAO } from "../../dao/StatusDAO";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand,
  QueryCommand
} from "@aws-sdk/lib-dynamodb";
import { DynamoDBUserDAO } from "./DynamoDBUserDAO";

export class DynamoDBStatusDAO implements StatusDAO {
  private readonly client: DynamoDBDocumentClient;
  private readonly statusesTable = "Statuses";
  private readonly feedsTable = "Feeds";
  private readonly userDAO: DynamoDBUserDAO;

  constructor() {
    const dynamoDbClient = new DynamoDBClient({ region: "us-east-1" });
    this.client = DynamoDBDocumentClient.from(dynamoDbClient);
    this.userDAO = new DynamoDBUserDAO();
  }

  async postStatus(status: Status): Promise<void> {
    // Store the status in the Statuses table
    const statusParams = {
      TableName: this.statusesTable,
      Item: {
        userAlias: status.user.alias,
        timestamp: status.timestamp,
        post: status.post,
        firstName: status.user.firstName,
        lastName: status.user.lastName,
        imageUrl: status.user.imageUrl
      }
    };
    
    await this.client.send(new PutCommand(statusParams));
    
    // Also add to the author's own feed (for immediate visibility)
    const feedParams = {
      TableName: this.feedsTable,
      Item: {
        userAlias: status.user.alias,
        timestamp: status.timestamp,
        post: status.post,
        posterAlias: status.user.alias,
        posterFirstName: status.user.firstName,
        posterLastName: status.user.lastName,
        posterImageUrl: status.user.imageUrl
      }
    };
    
    await this.client.send(new PutCommand(feedParams));
    
    // The feed updates for followers are handled asynchronously by SQS
  }

  async getFeed(userAlias: string, limit: number, lastStatus: Status | null): Promise<[Status[], boolean]> {
    // Query the Feeds table
    const params: any = {
      TableName: this.feedsTable,
      KeyConditionExpression: "userAlias = :userAlias",
      ExpressionAttributeValues: {
        ":userAlias": userAlias
      },
      Limit: limit,
      ScanIndexForward: false // descending order by timestamp
    };

    // Add exclusive start key if we have a last status
    if (lastStatus) {
      params.ExclusiveStartKey = {
        userAlias: userAlias,
        timestamp: lastStatus.timestamp
      };
    }

    const result = await this.client.send(new QueryCommand(params));
    
    const statuses: Status[] = [];
    for (const item of result.Items || []) {
      const user = new User(
        item.posterFirstName,
        item.posterLastName,
        item.posterAlias,
        item.posterImageUrl
      );
      
      const status = new Status(item.post, user, item.timestamp);
      statuses.push(status);
    }

    return [statuses, !!result.LastEvaluatedKey];
  }

  async getStory(userAlias: string, limit: number, lastStatus: Status | null): Promise<[Status[], boolean]> {
    // Query the Statuses table
    const params: any = {
      TableName: this.statusesTable,
      KeyConditionExpression: "userAlias = :userAlias",
      ExpressionAttributeValues: {
        ":userAlias": userAlias
      },
      Limit: limit,
      ScanIndexForward: false // descending order by timestamp
    };

    // Add exclusive start key if we have a last status
    if (lastStatus) {
      params.ExclusiveStartKey = {
        userAlias: userAlias,
        timestamp: lastStatus.timestamp
      };
    }

    const result = await this.client.send(new QueryCommand(params));
    
    const statuses: Status[] = [];
    for (const item of result.Items || []) {
      const user = new User(
        item.firstName,
        item.lastName,
        item.userAlias,
        item.imageUrl
      );
      
      const status = new Status(item.post, user, item.timestamp);
      statuses.push(status);
    }

    return [statuses, !!result.LastEvaluatedKey];
  }
}