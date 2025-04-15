"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatusService = void 0;
const tweeter_shared_1 = require("tweeter-shared");
class StatusService {
    daoFactory;
    constructor(daoFactory) {
        this.daoFactory = daoFactory;
    }
    async loadMoreFeedItems(token, userAlias, pageSize, lastItem) {
        // Validate token
        const authTokenDAO = this.daoFactory.getAuthTokenDAO();
        const tokenValid = await authTokenDAO.validateToken(token);
        if (!tokenValid) {
            throw new Error("Invalid or expired token");
        }
        // Convert the DTO to a domain object if it's not null
        const lastStatus = lastItem ?
            new tweeter_shared_1.Status(lastItem.post, tweeter_shared_1.User.fromDTO(lastItem.user), lastItem.timestamp) :
            null;
        // Get the page of statuses from the feed
        const statusDAO = this.daoFactory.getStatusDAO();
        const [statuses, hasMore] = await statusDAO.getFeed(userAlias, pageSize, lastStatus);
        // Convert the domain objects to DTOs
        const dtos = statuses.map(status => status.dto);
        return [dtos, hasMore];
    }
    async loadMoreStoryItems(token, userAlias, pageSize, lastItem) {
        // Validate token
        const authTokenDAO = this.daoFactory.getAuthTokenDAO();
        const tokenValid = await authTokenDAO.validateToken(token);
        if (!tokenValid) {
            throw new Error("Invalid or expired token");
        }
        // Convert the DTO to a domain object if it's not null
        const lastStatus = lastItem ?
            new tweeter_shared_1.Status(lastItem.post, tweeter_shared_1.User.fromDTO(lastItem.user), lastItem.timestamp) :
            null;
        // Get the page of statuses from the story
        const statusDAO = this.daoFactory.getStatusDAO();
        const [statuses, hasMore] = await statusDAO.getStory(userAlias, pageSize, lastStatus);
        // Convert the domain objects to DTOs
        const dtos = statuses.map(status => status.dto);
        return [dtos, hasMore];
    }
    async postStatus(token, post, userDTO, timestamp) {
        // Validate token
        const authTokenDAO = this.daoFactory.getAuthTokenDAO();
        const tokenValid = await authTokenDAO.validateToken(token);
        if (!tokenValid) {
            throw new Error("Invalid or expired token");
        }
        // Get user details
        const user = tweeter_shared_1.User.fromDTO(userDTO);
        // Create status and post it
        const status = new tweeter_shared_1.Status(post, user, timestamp);
        const statusDAO = this.daoFactory.getStatusDAO();
        await statusDAO.postStatus(status);
    }
}
exports.StatusService = StatusService;
