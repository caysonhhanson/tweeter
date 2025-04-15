"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const StatusService_1 = require("../../model/service/StatusService");
const DynamoDBDAOFactory_1 = require("../../model/factory/DynamoDBDAOFactory");
// Create a DAO factory instance
const daoFactory = new DynamoDBDAOFactory_1.DynamoDBDAOFactory();
const handler = async (request) => {
    try {
        // Create the service with the factory
        const statusService = new StatusService_1.StatusService(daoFactory);
        const [items, hasMore] = await statusService.loadMoreStoryItems(request.token, request.userAlias, request.pageSize, request.lastItem);
        return {
            success: true,
            message: null,
            items,
            hasMore
        };
    }
    catch (error) {
        console.error("Error in GetStoryLambda:", error);
        return {
            success: false,
            message: error instanceof Error ? error.message : "Unknown error occurred",
            items: null,
            hasMore: false
        };
    }
};
exports.handler = handler;
