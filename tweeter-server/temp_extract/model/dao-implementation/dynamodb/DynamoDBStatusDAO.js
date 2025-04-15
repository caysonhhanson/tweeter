"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DynamoDBStatusDAO = void 0;
const tweeter_shared_1 = require("tweeter-shared");
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const DynamoDBUserDAO_1 = require("./DynamoDBUserDAO");
const DynamoDBFollowDAO_1 = require("./DynamoDBFollowDAO");
class DynamoDBStatusDAO {
    client;
    statusesTable = "Statuses";
    feedsTable = "Feeds";
    userDAO;
    followDAO;
    constructor() {
        const dynamoDbClient = new client_dynamodb_1.DynamoDBClient({ region: "us-east-1" });
        this.client = lib_dynamodb_1.DynamoDBDocumentClient.from(dynamoDbClient);
        this.userDAO = new DynamoDBUserDAO_1.DynamoDBUserDAO();
        this.followDAO = new DynamoDBFollowDAO_1.DynamoDBFollowDAO();
    }
    async postStatus(status) {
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
        await this.client.send(new lib_dynamodb_1.PutCommand(statusParams));
        // Get followers to add this status to their feeds
        await this.addStatusToFollowerFeeds(status);
    }
    async getFeed(userAlias, limit, lastStatus) {
        // Query the Feeds table
        const params = {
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
        const result = await this.client.send(new lib_dynamodb_1.QueryCommand(params));
        const statuses = [];
        for (const item of result.Items || []) {
            const user = new tweeter_shared_1.User(item.posterFirstName, item.posterLastName, item.posterAlias, item.posterImageUrl);
            const status = new tweeter_shared_1.Status(item.post, user, item.timestamp);
            statuses.push(status);
        }
        return [statuses, !!result.LastEvaluatedKey];
    }
    async getStory(userAlias, limit, lastStatus) {
        // Query the Statuses table
        const params = {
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
        const result = await this.client.send(new lib_dynamodb_1.QueryCommand(params));
        const statuses = [];
        for (const item of result.Items || []) {
            const user = new tweeter_shared_1.User(item.firstName, item.lastName, item.userAlias, item.imageUrl);
            const status = new tweeter_shared_1.Status(item.post, user, item.timestamp);
            statuses.push(status);
        }
        return [statuses, !!result.LastEvaluatedKey];
    }
    // Helper method to add a status to all followers' feeds
    async addStatusToFollowerFeeds(status) {
        // Fetch all followers (might need pagination for many followers)
        let followers = [];
        let lastFollower = null;
        let hasMoreFollowers = true;
        while (hasMoreFollowers) {
            const [batch, hasMore] = await this.followDAO.getFollowers(status.user.alias, 25, lastFollower);
            followers = [...followers, ...batch];
            hasMoreFollowers = hasMore;
            lastFollower = batch.length > 0 ? batch[batch.length - 1] : null;
        }
        // Use BatchWriteCommand to update follower feeds in batches of 25 (DynamoDB limit)
        const batchSize = 25;
        for (let i = 0; i < followers.length; i += batchSize) {
            const batch = followers.slice(i, i + batchSize);
            const writeRequests = batch.map(follower => ({
                PutRequest: {
                    Item: {
                        userAlias: follower.alias,
                        timestamp: status.timestamp,
                        post: status.post,
                        posterAlias: status.user.alias,
                        posterFirstName: status.user.firstName,
                        posterLastName: status.user.lastName,
                        posterImageUrl: status.user.imageUrl
                    }
                }
            }));
            const params = {
                RequestItems: {
                    [this.feedsTable]: writeRequests
                }
            };
            await this.client.send(new lib_dynamodb_1.BatchWriteCommand(params));
        }
    }
}
exports.DynamoDBStatusDAO = DynamoDBStatusDAO;
