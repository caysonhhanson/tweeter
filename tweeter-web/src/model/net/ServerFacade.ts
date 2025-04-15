import {
  User,
  UserDTO,
  Status,
  StatusDTO,
  PagedUserRequest,
  PagedUserResponse,
  PagedStatusRequest,
  PagedStatusResponse,
  PostStatusRequest,
  PostStatusResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  LogoutRequest,
  LogoutResponse,
  GetUserRequest,
  GetUserResponse,
  GetFollowCountRequest,
  GetFollowCountResponse,
  IsFollowerRequest,
  IsFollowerResponse,
  FollowRequest,
  FollowResponse,
  UnfollowRequest,
  UnfollowResponse,
  AuthToken
} from "tweeter-shared";
import { ClientCommunicator } from "./ClientCommunicator";
import { Buffer } from "buffer";

export class ServerFacade {
  private SERVER_URL = "https://b1nf9vy74e.execute-api.us-east-1.amazonaws.com/Done";
  private clientCommunicator = new ClientCommunicator(this.SERVER_URL);

  // FOLLOW FEATURES

  public async getMoreFollowees(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: User | null
  ): Promise<[User[], boolean]> {
    const request: PagedUserRequest = {
      token: authToken.token,
      userAlias,
      pageSize,
      lastItem: lastItem ? lastItem.dto : null
    };

    const response = await this.clientCommunicator.doPost<
      PagedUserRequest,
      PagedUserResponse
    >(request, "/follow/list");

    if (response.success) {
      if (response.items === null) {
        throw new Error("No followees found");
      } else {
        // Convert the DTOs to User objects
        const users = response.items.map(dto => User.fromDTO(dto)!);
        return [users, response.hasMore];
      }
    } else {
      console.error(response);
      throw new Error(response.message || "Error fetching followees");
    }
  }

  public async getMoreFollowers(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: User | null
  ): Promise<[User[], boolean]> {
    const request: PagedUserRequest = {
      token: authToken.token,
      userAlias,
      pageSize,
      lastItem: lastItem ? lastItem.dto : null
    };

    const response = await this.clientCommunicator.doPost<
      PagedUserRequest,
      PagedUserResponse
    >(request, "/followers/list");

    if (response.success) {
      if (response.items === null) {
        throw new Error("No followers found");
      } else {
        // Convert the DTOs to User objects
        const users = response.items.map(dto => User.fromDTO(dto)!);
        return [users, response.hasMore];
      }
    } else {
      console.error(response);
      throw new Error(response.message || "Error fetching followers");
    }
  }

  public async getFollowerCount(
    authToken: AuthToken,
    user: User
  ): Promise<number> {
    const request: GetFollowCountRequest = {
      token: authToken.token,
      userAlias: user.alias
    };

    const response = await this.clientCommunicator.doPost<
      GetFollowCountRequest,
      GetFollowCountResponse
    >(request, "/user/follower-count");

    if (response.success) {
      return response.count;
    } else {
      console.error(response);
      throw new Error(response.message || "Error getting follower count");
    }
  }

  public async getFolloweeCount(
    authToken: AuthToken,
    user: User
  ): Promise<number> {
    const request: GetFollowCountRequest = {
      token: authToken.token,
      userAlias: user.alias
    };

    const response = await this.clientCommunicator.doPost<
      GetFollowCountRequest,
      GetFollowCountResponse
    >(request, "/user/followee-count");

    if (response.success) {
      return response.count;
    } else {
      console.error(response);
      throw new Error(response.message || "Error getting followee count");
    }
  }

  public async getIsFollowerStatus(
    authToken: AuthToken,
    follower: User,
    followee: User
  ): Promise<boolean> {
    const request: IsFollowerRequest = {
      token: authToken.token,
      follower: follower.dto,
      followee: followee.dto
    };

    const response = await this.clientCommunicator.doPost<
      IsFollowerRequest,
      IsFollowerResponse
    >(request, "/user/is-follower");

    if (response.success) {
      return response.isFollower;
    } else {
      console.error(response);
      throw new Error(response.message || "Error checking follower status");
    }
  }

  public async follow(
    authToken: AuthToken,
    followee: User
  ): Promise<[number, number]> {
    const request: FollowRequest = {
      token: authToken.token,
      followee: followee.dto
    };

    const response = await this.clientCommunicator.doPost<
      FollowRequest,
      FollowResponse
    >(request, "/user/follow");

    if (response.success) {
      return [response.followerCount, response.followeeCount];
    } else {
      console.error(response);
      throw new Error(response.message || "Error following user");
    }
  }

  public async unfollow(
    authToken: AuthToken,
    followee: User
  ): Promise<[number, number]> {
    const request: UnfollowRequest = {
      token: authToken.token,
      followee: followee.dto
    };

    const response = await this.clientCommunicator.doPost<
      UnfollowRequest,
      UnfollowResponse
    >(request, "/user/unfollow");

    if (response.success) {
      return [response.followerCount, response.followeeCount];
    } else {
      console.error(response);
      throw new Error(response.message || "Error unfollowing user");
    }
  }

  // STATUS FEATURES

  public async getMoreFeedItems(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: Status | null
  ): Promise<[Status[], boolean]> {
    const request: PagedStatusRequest = {
      token: authToken.token,
      userAlias,
      pageSize,
      lastItem: lastItem ? lastItem.dto : null
    };

    const response = await this.clientCommunicator.doPost<
      PagedStatusRequest,
      PagedStatusResponse
    >(request, "/status/feed");

    if (response.success) {
      if (response.items === null) {
        throw new Error("No feed items found");
      } else {
        // Convert the DTOs to Status objects
        const statuses = response.items.map(dto => Status.fromDTO(dto)!);
        return [statuses, response.hasMore];
      }
    } else {
      console.error(response);
      throw new Error(response.message || "Error fetching feed items");
    }
  }

  public async getMoreStoryItems(
    authToken: AuthToken,
    userAlias: string,
    pageSize: number,
    lastItem: Status | null
  ): Promise<[Status[], boolean]> {
    const request: PagedStatusRequest = {
      token: authToken.token,
      userAlias,
      pageSize,
      lastItem: lastItem ? lastItem.dto : null
    };

    const response = await this.clientCommunicator.doPost<
      PagedStatusRequest,
      PagedStatusResponse
    >(request, "/status/story");

    if (response.success) {
      if (response.items === null) {
        throw new Error("No story items found");
      } else {
        // Convert the DTOs to Status objects
        const statuses = response.items.map(dto => Status.fromDTO(dto)!);
        return [statuses, response.hasMore];
      }
    } else {
      console.error(response);
      throw new Error(response.message || "Error fetching story items");
    }
  }

  public async postStatus(
    authToken: AuthToken,
    newStatus: Status
  ): Promise<void> {
    const request: PostStatusRequest = {
      token: authToken.token,
      post: newStatus.post,
      user: newStatus.user.dto,
      timestamp: newStatus.timestamp
    };

    const response = await this.clientCommunicator.doPost<
      PostStatusRequest,
      PostStatusResponse
    >(request, "/status/post");

    if (!response.success) {
      console.error(response);
      throw new Error(response.message || "Error posting status");
    }
  }

  // USER FEATURES

  public async login(
    alias: string,
    password: string
  ): Promise<[User, AuthToken]> {
    const request: LoginRequest = {
      alias,
      password
    };

    const response = await this.clientCommunicator.doPost<
      LoginRequest,
      LoginResponse
    >(request, "/user/login");

    if (response.success) {
      if (!response.user || !response.token) {
        throw new Error("Login failed: Missing user or token");
      } else {
        // Convert DTO to User object
        const user = User.fromDTO(response.user)!;
        // Create AuthToken from token string
        const authToken = new AuthToken(response.token, Date.now());
        return [user, authToken];
      }
    } else {
      console.error(response);
      throw new Error(response.message || "Login failed");
    }
  }

  public async register(
    firstName: string,
    lastName: string,
    alias: string,
    password: string,
    imageBytes: Uint8Array,
    imageFileExtension: string
  ): Promise<[User, AuthToken]> {
    const base64Image = Buffer.from(imageBytes).toString('base64');
    
    const request: RegisterRequest = {
      firstName,
      lastName,
      alias,
      password,
      imageBytes: base64Image,
      imageFileExtension
    };

    const response = await this.clientCommunicator.doPost<
      RegisterRequest,
      RegisterResponse
    >(request, "/user/register");

    if (response.success) {
      if (!response.user || !response.token) {
        throw new Error("Registration failed: Missing user or token");
      } else {
        // Convert DTO to User object
        const user = User.fromDTO(response.user)!;
        // Create AuthToken from token string
        const authToken = new AuthToken(response.token, Date.now());
        return [user, authToken];
      }
    } else {
      console.error(response);
      throw new Error(response.message || "Registration failed");
    }
  }

  public async logout(authToken: AuthToken): Promise<void> {
    const request: LogoutRequest = {
      token: authToken.token
    };

    const response = await this.clientCommunicator.doPost<
      LogoutRequest,
      LogoutResponse
    >(request, "/user/logout");

    if (!response.success) {
      console.error(response);
      throw new Error(response.message || "Logout failed");
    }
  }

  public async getUser(
    authToken: AuthToken,
    alias: string
  ): Promise<User | null> {
    const request: GetUserRequest = {
      token: authToken.token,
      alias
    };

    const response = await this.clientCommunicator.doPost<
      GetUserRequest,
      GetUserResponse
    >(request, "/user/get");

    if (response.success) {
      return response.user ? User.fromDTO(response.user) : null;
    } else {
      console.error(response);
      throw new Error(response.message || "Failed to get user");
    }
  }
}