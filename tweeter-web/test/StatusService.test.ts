import 'isomorphic-fetch';
import { StatusService } from '../src/model/service/StatusService';
import { UserService } from '../src/model/service/UserService';
import { Status, AuthToken, User } from 'tweeter-shared';

describe('StatusService', () => {
  jest.setTimeout(15000);
  
  let authToken: AuthToken;
  let statusService: StatusService;
  let testUser: User;
  
  beforeAll(async () => {
    try {
      const userService = new UserService();
      const timestamp = Date.now();
      
      const [user, token] = await userService.register(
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
      const userService = new UserService();
      const [user, token] = await userService.login('@allen', 'password');
      
      authToken = token;
      testUser = user;
    }
    
    statusService = new StatusService();
  });

  test('loadMoreStoryItems returns story statuses', async () => {
    const [statuses, hasMore] = await statusService.loadMoreStoryItems(
      authToken,
      testUser.alias,
      10,
      null
    );
    
    expect(statuses).toBeDefined();
    expect(Array.isArray(statuses)).toBe(true);
    expect(hasMore).toBeDefined();
    expect(typeof hasMore).toBe('boolean');
    
    if (statuses.length > 0) {
      const firstStatus = statuses[0];
      expect(firstStatus instanceof Status).toBe(true);
      expect(firstStatus.user).toBeDefined();
      expect(firstStatus.post).toBeDefined();
      expect(firstStatus.timestamp).toBeDefined();
      expect(typeof firstStatus.post).toBe('string');
      expect(firstStatus.post.length).toBeGreaterThan(0);
    }
  });
});