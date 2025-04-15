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
        const [followerCount, followeeCount] = await followService.unfollow(request.token, request.followee);
        return {
            success: true,
            message: null,
            followerCount,
            followeeCount
        };
    }
    catch (error) {
        console.error("Error in UnfollowLambda:", error);
        return {
            success: false,
            message: error instanceof Error ? error.message : "Unknown error occurred",
            followerCount: 0,
            followeeCount: 0
        };
    }
};
exports.handler = handler;
