"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const FollowService_1 = require("../../model/service/FollowService");
const DynamoDBDAOFactory_1 = require("../../model/factory/DynamoDBDAOFactory");
// Create a DAO factory instance
const daoFactory = new DynamoDBDAOFactory_1.DynamoDBDAOFactory();
const handler = async (request) => {
    try {
        // Create the service with the factory
        const followService = new FollowService_1.FollowService(daoFactory);
        const count = await followService.getFollowerCount(request.token, request.userAlias);
        return {
            success: true,
            message: null,
            count
        };
    }
    catch (error) {
        console.error("Error in GetFollowerCountLambda:", error);
        return {
            success: false,
            message: error instanceof Error ? error.message : "Unknown error occurred",
            count: 0
        };
    }
};
exports.handler = handler;
