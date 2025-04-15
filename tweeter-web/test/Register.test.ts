import 'isomorphic-fetch';
import { ServerFacade } from '../src/model/net/ServerFacade';
import { User, AuthToken } from 'tweeter-shared';

describe('ServerFacade', () => {
  jest.setTimeout(15000);

  const serverFacade = new ServerFacade();

  test('register creates a new user and returns auth token', async () => {
    const timestamp = Date.now();
    const firstName = 'Test';
    const lastName = 'User';
    const alias = `@testuser${timestamp}`;
    const password = 'password123';
    const imageBytes = new Uint8Array();
    const imageFileExtension = 'jpg';
    
    const [user, authToken] = await serverFacade.register(
      firstName,
      lastName,
      alias,
      password,
      imageBytes,
      imageFileExtension
    );
    
    expect(user).toBeDefined();
    expect(user instanceof User).toBe(true);
    expect(authToken).toBeDefined();
    expect(authToken instanceof AuthToken).toBe(true);

    expect(user.firstName).toBeDefined();
    expect(user.lastName).toBeDefined();
    expect(user.alias).toBeDefined();
    expect(user.imageUrl).toBeDefined();
    
    expect(authToken.token).toBeDefined();
    expect(typeof authToken.token).toBe('string');
    expect(authToken.token.length).toBeGreaterThan(0);
  });
});