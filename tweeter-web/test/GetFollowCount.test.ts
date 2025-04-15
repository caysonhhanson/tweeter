import 'isomorphic-fetch';
import { ServerFacade } from '../src/model/net/ServerFacade';
import { User, AuthToken } from 'tweeter-shared';

describe('ServerFacade', () => {
  jest.setTimeout(15000);

  const serverFacade = new ServerFacade();
  let authToken: AuthToken;
  let testUser: User;
  
  beforeAll(async () => {
    try {
      const timestamp = Date.now();
      const [user, token] = await serverFacade.register(
        'Test',
        'User',
        `@testuser${timestamp}`,
        'password123',
        new Uint8Array(),
        'jpg'
      );
      authToken = token;
      testUser = user;
    } catch (error) {
      const [user, token] = await serverFacade.login('@allen', 'password');
      authToken = token;
      testUser = user;
    }
  });

  test('getFollowerCount returns follower count for a user', async () => {
    const user = new User(
      'Allen',
      'Anderson',
      '@allen',
      'https://faculty.cs.byu.edu/~jwilkerson/cs340/tweeter/images/donald_duck.png'
    );
    
    const followerCount = await serverFacade.getFollowerCount(
      authToken,
      user
    );
    
    expect(followerCount).toBeDefined();
    expect(typeof followerCount).toBe('number');
    expect(followerCount).toBeGreaterThanOrEqual(0);
  });

  test('getFolloweeCount returns followee count for a user', async () => {
    const user = new User(
      'Allen',
      'Anderson',
      '@allen',
      'https://faculty.cs.byu.edu/~jwilkerson/cs340/tweeter/images/donald_duck.png'
    );
    
    const followeeCount = await serverFacade.getFolloweeCount(
      authToken,
      user
    );
    
    expect(followeeCount).toBeDefined();
    expect(typeof followeeCount).toBe('number');
    expect(followeeCount).toBeGreaterThanOrEqual(0);
  });
});