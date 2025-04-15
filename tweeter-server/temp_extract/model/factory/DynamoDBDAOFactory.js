"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DynamoDBDAOFactory = void 0;
const dynamodb_1 = require("../dao-implementation/dynamodb");
const S3ImageDAO_1 = require("../dao-implementation/s3/S3ImageDAO");
class DynamoDBDAOFactory {
    getAuthTokenDAO() {
        return new dynamodb_1.DynamoDBAuthTokenDAO();
    }
    getFollowDAO() {
        return new dynamodb_1.DynamoDBFollowDAO();
    }
    getStatusDAO() {
        return new dynamodb_1.DynamoDBStatusDAO();
    }
    getUserDAO() {
        return new dynamodb_1.DynamoDBUserDAO();
    }
    getImageDAO() {
        return new S3ImageDAO_1.S3ImageDAO();
    }
}
exports.DynamoDBDAOFactory = DynamoDBDAOFactory;
