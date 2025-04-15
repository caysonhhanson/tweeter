"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.DynamoDBUserDAO = void 0;
const tweeter_shared_1 = require("tweeter-shared");
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const bcrypt = __importStar(require("bcryptjs"));
class DynamoDBUserDAO {
    client;
    tableName = "Users";
    constructor() {
        const dynamoDbClient = new client_dynamodb_1.DynamoDBClient({ region: "us-east-1" });
        this.client = lib_dynamodb_1.DynamoDBDocumentClient.from(dynamoDbClient);
    }
    async getUser(alias) {
        const params = {
            TableName: this.tableName,
            Key: {
                alias: alias
            }
        };
        const result = await this.client.send(new lib_dynamodb_1.GetCommand(params));
        if (!result.Item) {
            return null;
        }
        return new tweeter_shared_1.User(result.Item.firstName, result.Item.lastName, result.Item.alias, result.Item.imageUrl);
    }
    async createUser(firstName, lastName, alias, password, imageUrl) {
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
        await this.client.send(new lib_dynamodb_1.PutCommand(params));
        return new tweeter_shared_1.User(firstName, lastName, alias, imageUrl);
    }
    async validateCredentials(alias, password) {
        const params = {
            TableName: this.tableName,
            Key: {
                alias: alias
            }
        };
        const result = await this.client.send(new lib_dynamodb_1.GetCommand(params));
        if (!result.Item) {
            return false;
        }
        return bcrypt.compareSync(password, result.Item.hashedPassword);
    }
}
exports.DynamoDBUserDAO = DynamoDBUserDAO;
