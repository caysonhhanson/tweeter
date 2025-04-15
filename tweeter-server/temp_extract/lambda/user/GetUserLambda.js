"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const UserService_1 = require("../../model/service/UserService");
const DynamoDBDAOFactory_1 = require("../../model/factory/DynamoDBDAOFactory");
// Create a DAO factory instance
const daoFactory = new DynamoDBDAOFactory_1.DynamoDBDAOFactory();
const handler = async (request) => {
    try {
        // Create the service with the factory
        const userService = new UserService_1.UserService(daoFactory);
        const userDTO = await userService.getUser(request.token, request.alias);
        return {
            success: true,
            message: null,
            user: userDTO
        };
    }
    catch (error) {
        console.error("Error in GetUserLambda:", error);
        return {
            success: false,
            message: error instanceof Error ? error.message : "Unknown error occurred",
            user: null
        };
    }
};
exports.handler = handler;
