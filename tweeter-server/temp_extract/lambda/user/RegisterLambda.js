"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const UserService_1 = require("../../model/service/UserService");
const DynamoDBDAOFactory_1 = require("../../model/factory/DynamoDBDAOFactory");
// Create a DAO factory instance
const daoFactory = new DynamoDBDAOFactory_1.DynamoDBDAOFactory();
const handler = async (request) => {
    console.log("Register Lambda started");
    try {
        console.log("Creating DAO factory");
        const daoFactory = new DynamoDBDAOFactory_1.DynamoDBDAOFactory();
        console.log("Creating user service");
        const userService = new UserService_1.UserService(daoFactory);
        console.log("Calling register method with:", {
            firstName: request.firstName,
            lastName: request.lastName,
            alias: request.alias,
            // Don't log password
            imageFileExtension: request.imageFileExtension
        });
        // Convert base64 imageBytes back to Uint8Array if it exists
        let imageBytes;
        if (request.imageBytes) {
            // Create a proper Uint8Array from the buffer data
            const buffer = Buffer.from(request.imageBytes, 'base64');
            imageBytes = new Uint8Array(buffer);
        }
        const [userDTO, token] = await userService.register(request.firstName, request.lastName, request.alias, request.password, request.imageFileExtension, imageBytes);
        console.log("Registration successful");
        return {
            success: true,
            message: null,
            user: userDTO,
            token
        };
    }
    catch (error) {
        console.error("Error in RegisterLambda:", error);
        return {
            success: false,
            message: error instanceof Error ? error.message : "Unknown error occurred",
            user: null,
            token: null
        };
    }
};
exports.handler = handler;
