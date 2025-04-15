import { User } from "tweeter-shared";
import { FollowDAO } from "../../dao/FollowDAO";
import { DynamoDBClient, Select } from "@aws-sdk/client-dynamodb";
import { 
  DynamoDBDocumentClient, 
  QueryCommand, 
  PutCommand, 
  DeleteCommand, 
  GetCommand,
  ScanCommand
} from "@aws-sdk/lib-dynamodb";
import { DynamoDBUserDAO } from "./DynamoDBUserDAO";

export class DynamoDBFollowDAO implements FollowDAO {
  private readonly client: DynamoDBDocumentClient;
  private readonly followsTable = "Follows";
  private readonly userDAO: DynamoDBUserDAO;

  constructor() {
    const dynamoDbClient = new DynamoDBClient({ region: "us-east-1" });
    this.client = DynamoDBDocumentClient.from(dynamoDbClient);
    this.userDAO = new DynamoDBUserDAO();
  }

  async getFollowers(userAlias: string, limit: number, lastFollower: User | null): Promise<[User[], boolean]> {
    // Query the GSI (Global Secondary Index) to find users following the specified user
    // In this index, followeeAlias is the partition key and followerAlias is the sort key
    const params: any = {
      TableName: this.followsTable,
      IndexName: "followee-follower-index",
      KeyConditionExpression: "followeeAlias = :followeeAlias",
      ExpressionAttributeValues: {
        ":followeeAlias": userAlias
      },
      Limit: limit,
      ScanIndexForward: true // ascending order
    };

    // Add exclusive start key if we have a last follower
    if (lastFollower) {
      params.ExclusiveStartKey = {
        followerAlias: lastFollower.alias,
        followeeAlias: userAlias
      };
    }

    const result = await this.client.send(new QueryCommand(params));
    
    const followers: User[] = [];
    for (const item of result.Items || []) {
      const follower = await this.userDAO.getUser(item.followerAlias);
      if (follower) {
        followers.push(follower);
      }
    }

    return [followers, !!result.LastEvaluatedKey];
  }

  async getFollowees(userAlias: string, limit: number, lastFollowee: User | null): Promise<[User[], boolean]> {
    // Query the main table where followerAlias is the partition key
    const params: any = {
      TableName: this.followsTable,
      KeyConditionExpression: "followerAlias = :followerAlias",
      ExpressionAttributeValues: {
        ":followerAlias": userAlias
      },
      Limit: limit,
      ScanIndexForward: true // ascending order
    };

    // Add exclusive start key if we have a last followee
    if (lastFollowee) {
      params.ExclusiveStartKey = {
        followerAlias: userAlias,
        followeeAlias: lastFollowee.alias
      };
    }

    const result = await this.client.send(new QueryCommand(params));
    
    const followees: User[] = [];
    for (const item of result.Items || []) {
      const followee = await this.userDAO.getUser(item.followeeAlias);
      if (followee) {
        followees.push(followee);
      }
    }

    return [followees, !!result.LastEvaluatedKey];
  }

  async getFollowerCount(userAlias: string): Promise<number> {
    const params = {
      TableName: this.followsTable,
      IndexName: "followee-follower-index",
      KeyConditionExpression: "followeeAlias = :followeeAlias",
      ExpressionAttributeValues: {
        ":followeeAlias": userAlias
      },
      Select: Select.COUNT
    };

    const result = await this.client.send(new QueryCommand(params));
    return result.Count || 0;
  }

  async getFolloweeCount(userAlias: string): Promise<number> {
    const params = {
      TableName: this.followsTable,
      KeyConditionExpression: "followerAlias = :followerAlias",
      ExpressionAttributeValues: {
        ":followerAlias": userAlias
      },
      Select: Select.COUNT
    };

    const result = await this.client.send(new QueryCommand(params));
    return result.Count || 0;
  }

  async isFollower(followerAlias: string, followeeAlias: string): Promise<boolean> {
    const params = {
      TableName: this.followsTable,
      Key: {
        followerAlias: followerAlias,
        followeeAlias: followeeAlias
      }
    };

    const result = await this.client.send(new GetCommand(params));
    return !!result.Item;
  }

  async follow(followerAlias: string, followeeAlias: string): Promise<[number, number]> {
    // Check if already following
    const isAlreadyFollowing = await this.isFollower(followerAlias, followeeAlias);
    if (!isAlreadyFollowing) {
      const params = {
        TableName: this.followsTable,
        Item: {
          followerAlias: followerAlias,
          followeeAlias: followeeAlias,
          timestamp: Date.now()
        }
      };

      await this.client.send(new PutCommand(params));
      
      // Update feeds after follow (could be implemented in a separate method/class)
      await this.updateFeedsAfterFollow(followerAlias, followeeAlias);
    }

    // Get updated counts
    const followerCount = await this.getFollowerCount(followeeAlias);
    const followeeCount = await this.getFolloweeCount(followerAlias);
    
    return [followerCount, followeeCount];
  }

  async unfollow(followerAlias: string, followeeAlias: string): Promise<[number, number]> {
    const params = {
      TableName: this.followsTable,
      Key: {
        followerAlias: followerAlias,
        followeeAlias: followeeAlias
      }
    };

    await this.client.send(new DeleteCommand(params));
    
    // Update feeds after unfollow (could be implemented in a separate method/class)
    await this.updateFeedsAfterUnfollow(followerAlias, followeeAlias);

    // Get updated counts
    const followerCount = await this.getFollowerCount(followeeAlias);
    const followeeCount = await this.getFolloweeCount(followerAlias);
    
    return [followerCount, followeeCount];
  }

  // Helper method to update feeds after follow
  private async updateFeedsAfterFollow(followerAlias: string, followeeAlias: string): Promise<void> {
    // Implementation would add followee's statuses to follower's feed
    // This is where you'd implement the pre-computed feed functionality
    // For brevity, the full implementation is omitted
  }

  // Helper method to update feeds after unfollow
  private async updateFeedsAfterUnfollow(followerAlias: string, followeeAlias: string): Promise<void> {
    // Implementation would remove followee's statuses from follower's feed
    // For brevity, the full implementation is omitted
  }
}