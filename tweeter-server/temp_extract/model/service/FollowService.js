"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FollowService = void 0;
const tweeter_shared_1 = require("tweeter-shared");
class FollowService {
    daoFactory;
    constructor(daoFactory) {
        this.daoFactory = daoFactory;
    }
    async loadMoreFollowers(token, userAlias, pageSize, lastItem) {
        // Validate token
        const authTokenDAO = this.daoFactory.getAuthTokenDAO();
        const tokenValid = await authTokenDAO.validateToken(token);
        if (!tokenValid) {
            throw new Error("Invalid or expired token");
        }
        // Convert the DTO to a domain object if it's not null
        const lastUser = tweeter_shared_1.User.fromDTO(lastItem);
        // Get the page of followers
        const followDAO = this.daoFactory.getFollowDAO();
        const [users, hasMore] = await followDAO.getFollowers(userAlias, pageSize, lastUser);
        // Convert the domain objects to DTOs
        const dtos = users.map(user => user.dto);
        return [dtos, hasMore];
    }
    async loadMoreFollowees(token, userAlias, pageSize, lastItem) {
        // Validate token
        const authTokenDAO = this.daoFactory.getAuthTokenDAO();
        const tokenValid = await authTokenDAO.validateToken(token);
        if (!tokenValid) {
            throw new Error("Invalid or expired token");
        }
        // Convert the DTO to a domain object if it's not null
        const lastUser = tweeter_shared_1.User.fromDTO(lastItem);
        // Get the page of followees
        const followDAO = this.daoFactory.getFollowDAO();
        const [users, hasMore] = await followDAO.getFollowees(userAlias, pageSize, lastUser);
        // Convert the domain objects to DTOs
        const dtos = users.map(user => user.dto);
        return [dtos, hasMore];
    }
    async getFollowerCount(token, userAlias) {
        // Validate token
        const authTokenDAO = this.daoFactory.getAuthTokenDAO();
        const tokenValid = await authTokenDAO.validateToken(token);
        if (!tokenValid) {
            throw new Error("Invalid or expired token");
        }
        const followDAO = this.daoFactory.getFollowDAO();
        return followDAO.getFollowerCount(userAlias);
    }
    async getFolloweeCount(token, userAlias) {
        // Validate token
        const authTokenDAO = this.daoFactory.getAuthTokenDAO();
        const tokenValid = await authTokenDAO.validateToken(token);
        if (!tokenValid) {
            throw new Error("Invalid or expired token");
        }
        const followDAO = this.daoFactory.getFollowDAO();
        return followDAO.getFolloweeCount(userAlias);
    }
    async isFollower(token, followerDTO, followeeDTO) {
        // Validate token
        const authTokenDAO = this.daoFactory.getAuthTokenDAO();
        const tokenValid = await authTokenDAO.validateToken(token);
        if (!tokenValid) {
            throw new Error("Invalid or expired token");
        }
        const follower = tweeter_shared_1.User.fromDTO(followerDTO);
        const followee = tweeter_shared_1.User.fromDTO(followeeDTO);
        const followDAO = this.daoFactory.getFollowDAO();
        return followDAO.isFollower(follower.alias, followee.alias);
    }
    async follow(token, followeeDTO) {
        // Validate token
        const authTokenDAO = this.daoFactory.getAuthTokenDAO();
        const tokenValid = await authTokenDAO.validateToken(token);
        if (!tokenValid) {
            throw new Error("Invalid or expired token");
        }
        // Get the user alias from the token
        const tokenItem = await authTokenDAO.getTokenDetails(token);
        const followerAlias = tokenItem.userAlias;
        const followee = tweeter_shared_1.User.fromDTO(followeeDTO);
        const followDAO = this.daoFactory.getFollowDAO();
        return followDAO.follow(followerAlias, followee.alias);
    }
    async unfollow(token, followeeDTO) {
        // Validate token
        const authTokenDAO = this.daoFactory.getAuthTokenDAO();
        const tokenValid = await authTokenDAO.validateToken(token);
        if (!tokenValid) {
            throw new Error("Invalid or expired token");
        }
        // Get the user alias from the token
        const tokenItem = await authTokenDAO.getTokenDetails(token);
        const followerAlias = tokenItem.userAlias;
        const followee = tweeter_shared_1.User.fromDTO(followeeDTO);
        const followDAO = this.daoFactory.getFollowDAO();
        return followDAO.unfollow(followerAlias, followee.alias);
    }
}
exports.FollowService = FollowService;
