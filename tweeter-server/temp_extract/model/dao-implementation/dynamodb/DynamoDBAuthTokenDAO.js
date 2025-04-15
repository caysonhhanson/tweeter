"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DynamoDBAuthTokenDAO = void 0;
const tweeter_shared_1 = require("tweeter-shared");
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const uuid_1 = require("uuid");
class DynamoDBAuthTokenDAO {
    client;
    tableName = "AuthTokens";
    // Timeout for tokens in milliseconds (e.g., 2 hours)
    tokenTimeout = 2 * 60 * 60 * 1000;
    constructor() {
        const dynamoDbClient = new client_dynamodb_1.DynamoDBClient({ region: "us-east-1" });
        this.client = lib_dynamodb_1.DynamoDBDocumentClient.from(dynamoDbClient);
    }
    async createToken(userAlias) {
        const tokenString = (0, uuid_1.v4)();
        const timestamp = Date.now();
        const authToken = new tweeter_shared_1.AuthToken(tokenString, timestamp);
        const params = {
            TableName: this.tableName,
            Item: {
                token: tokenString,
                userAlias: userAlias,
                timestamp: timestamp
            }
        };
        await this.client.send(new lib_dynamodb_1.PutCommand(params));
        return authToken;
    }
    async validateToken(token) {
        const params = {
            TableName: this.tableName,
            Key: {
                token: token
            }
        };
        const result = await this.client.send(new lib_dynamodb_1.GetCommand(params));
        if (!result.Item) {
            return false;
        }
        const timestamp = result.Item.timestamp;
        const currentTime = Date.now();
        // Check if token has expired
        return (currentTime - timestamp) <= this.tokenTimeout;
    }
    async deleteToken(token) {
        const params = {
            TableName: this.tableName,
            Key: {
                token: token
            }
        };
        await this.client.send(new lib_dynamodb_1.DeleteCommand(params));
    }
    async getTokenDetails(token) {
        const params = {
            TableName: this.tableName,
            Key: {
                token: token
            }
        };
        const result = await this.client.send(new lib_dynamodb_1.GetCommand(params));
        if (!result.Item) {
            throw new Error("Token not found");
        }
        return result.Item;
    }
}
exports.DynamoDBAuthTokenDAO = DynamoDBAuthTokenDAO;
