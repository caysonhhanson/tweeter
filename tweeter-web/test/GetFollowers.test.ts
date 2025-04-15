import 'isomorphic-fetch';
import { ServerFacade } from '../src/model/net/ServerFacade';
import { User, AuthToken } from 'tweeter-shared';

describe('ServerFacade', () => {
  jest.setTimeout(15000);

  const serverFacade = new ServerFacade();
  let authToken: AuthToken;
  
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
    } catch (error) {
      const [user, token] = await serverFacade.login('@allen', 'password');
      authToken = token;
    }
  });

  test('getMoreFollowers returns a list of followers', async () => {
    const userAlias = '@allen';
    const pageSize = 10;
    
    const [followers, hasMore] = await serverFacade.getMoreFollowers(
      authToken,
      userAlias,
      pageSize,
      null
    );
    
    expect(followers).toBeDefined();
    expect(Array.isArray(followers)).toBe(true);
    expect(hasMore).toBeDefined();
    expect(typeof hasMore).toBe('boolean');
    
    if (followers.length > 0) {
      const firstFollower = followers[0];
      expect(firstFollower instanceof User).toBe(true);
      expect(firstFollower.firstName).toBeDefined();
      expect(firstFollower.lastName).toBeDefined();
      expect(firstFollower.alias).toBeDefined();
      expect(firstFollower.imageUrl).toBeDefined();
    }
  });
});