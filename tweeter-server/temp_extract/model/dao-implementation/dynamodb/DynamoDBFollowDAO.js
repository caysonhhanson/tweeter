"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DynamoDBFollowDAO = void 0;
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const DynamoDBUserDAO_1 = require("./DynamoDBUserDAO");
class DynamoDBFollowDAO {
    client;
    followsTable = "Follows";
    userDAO;
    constructor() {
        const dynamoDbClient = new client_dynamodb_1.DynamoDBClient({ region: "us-east-1" });
        this.client = lib_dynamodb_1.DynamoDBDocumentClient.from(dynamoDbClient);
        this.userDAO = new DynamoDBUserDAO_1.DynamoDBUserDAO();
    }
    async getFollowers(userAlias, limit, lastFollower) {
        // Query the GSI (Global Secondary Index) to find users following the specified user
        // In this index, followeeAlias is the partition key and followerAlias is the sort key
        const params = {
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
        const result = await this.client.send(new lib_dynamodb_1.QueryCommand(params));
        const followers = [];
        for (const item of result.Items || []) {
            const follower = await this.userDAO.getUser(item.followerAlias);
            if (follower) {
                followers.push(follower);
            }
        }
        return [followers, !!result.LastEvaluatedKey];
    }
    async getFollowees(userAlias, limit, lastFollowee) {
        // Query the main table where followerAlias is the partition key
        const params = {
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
        const result = await this.client.send(new lib_dynamodb_1.QueryCommand(params));
        const followees = [];
        for (const item of result.Items || []) {
            const followee = await this.userDAO.getUser(item.followeeAlias);
            if (followee) {
                followees.push(followee);
            }
        }
        return [followees, !!result.LastEvaluatedKey];
    }
    async getFollowerCount(userAlias) {
        const params = {
            TableName: this.followsTable,
            IndexName: "followee-follower-index",
            KeyConditionExpression: "followeeAlias = :followeeAlias",
            ExpressionAttributeValues: {
                ":followeeAlias": userAlias
            },
            Select: client_dynamodb_1.Select.COUNT
        };
        const result = await this.client.send(new lib_dynamodb_1.QueryCommand(params));
        return result.Count || 0;
    }
    async getFolloweeCount(userAlias) {
        const params = {
            TableName: this.followsTable,
            KeyConditionExpression: "followerAlias = :followerAlias",
            ExpressionAttributeValues: {
                ":followerAlias": userAlias
            },
            Select: client_dynamodb_1.Select.COUNT
        };
        const result = await this.client.send(new lib_dynamodb_1.QueryCommand(params));
        return result.Count || 0;
    }
    async isFollower(followerAlias, followeeAlias) {
        const params = {
            TableName: this.followsTable,
            Key: {
                followerAlias: followerAlias,
                followeeAlias: followeeAlias
            }
        };
        const result = await this.client.send(new lib_dynamodb_1.GetCommand(params));
        return !!result.Item;
    }
    async follow(followerAlias, followeeAlias) {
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
            await this.client.send(new lib_dynamodb_1.PutCommand(params));
            // Update feeds after follow (could be implemented in a separate method/class)
            await this.updateFeedsAfterFollow(followerAlias, followeeAlias);
        }
        // Get updated counts
        const followerCount = await this.getFollowerCount(followeeAlias);
        const followeeCount = await this.getFolloweeCount(followerAlias);
        return [followerCount, followeeCount];
    }
    async unfollow(followerAlias, followeeAlias) {
        const params = {
            TableName: this.followsTable,
            Key: {
                followerAlias: followerAlias,
                followeeAlias: followeeAlias
            }
        };
        await this.client.send(new lib_dynamodb_1.DeleteCommand(params));
        // Update feeds after unfollow (could be implemented in a separate method/class)
        await this.updateFeedsAfterUnfollow(followerAlias, followeeAlias);
        // Get updated counts
        const followerCount = await this.getFollowerCount(followeeAlias);
        const followeeCount = await this.getFolloweeCount(followerAlias);
        return [followerCount, followeeCount];
    }
    // Helper method to update feeds after follow
    async updateFeedsAfterFollow(followerAlias, followeeAlias) {
        // Implementation would add followee's statuses to follower's feed
        // This is where you'd implement the pre-computed feed functionality
        // For brevity, the full implementation is omitted
    }
    // Helper method to update feeds after unfollow
    async updateFeedsAfterUnfollow(followerAlias, followeeAlias) {
        // Implementation would remove followee's statuses from follower's feed
        // For brevity, the full implementation is omitted
    }
}
exports.DynamoDBFollowDAO = DynamoDBFollowDAO;
