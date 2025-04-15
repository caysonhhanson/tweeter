import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { 
  DynamoDBDocumentClient, 
  BatchWriteCommand, 
  BatchWriteCommandInput 
} from "@aws-sdk/lib-dynamodb";
import * as bcrypt from 'bcryptjs';

// Constants
const TOTAL_USERS = 10000;
const BATCH_SIZE = 25; // DynamoDB batch write limit
const SPECIAL_USER_ALIAS = "@testuser"; // User with many followers
const DEFAULT_PASSWORD = "password";
const DEFAULT_IMAGE_URL = "https://faculty.cs.byu.edu/~jwilkerson/cs340/tweeter/images/donald_duck.png";

// Create DynamoDB client
const dynamoDBClient = new DynamoDBClient({ region: "us-east-1" });
const docClient = DynamoDBDocumentClient.from(dynamoDBClient);

/**
 * Creates test users in batches
 */
async function createUsers() {
  console.log("Creating users...");
  
  // Hash the default password
  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync(DEFAULT_PASSWORD, salt);
  
  // Create batches of users
  for (let i = 0; i < TOTAL_USERS; i += BATCH_SIZE) {
    const batch = [];
    
    for (let j = 0; j < BATCH_SIZE && i + j < TOTAL_USERS; j++) {
      const userNumber = i + j;
      
      // Create a unique alias (except for our special test user)
      const alias = userNumber === 0 ? SPECIAL_USER_ALIAS : `@testuser${userNumber}`;
      
      batch.push({
        PutRequest: {
          Item: {
            alias: alias,
            firstName: `First${userNumber}`,
            lastName: `Last${userNumber}`,
            hashedPassword: hashedPassword,
            imageUrl: DEFAULT_IMAGE_URL
          }
        }
      });
    }
    
    const params: BatchWriteCommandInput = {
      RequestItems: {
        Users: batch
      }
    };
    
    await docClient.send(new BatchWriteCommand(params));
    console.log(`Created users ${i} to ${Math.min(i + BATCH_SIZE - 1, TOTAL_USERS - 1)}`);
  }
  
  console.log("User creation complete!");
}

/**
 * Creates follow relationships so test user has many followers
 */
async function createFollowers() {
  console.log("Creating followers for special user...");
  
  // Make all other users follow our special user
  for (let i = 1; i < TOTAL_USERS; i += BATCH_SIZE) {
    const batch = [];
    
    for (let j = 0; j < BATCH_SIZE && i + j < TOTAL_USERS; j++) {
      const followerNumber = i + j;
      const followerAlias = `@testuser${followerNumber}`;
      
      batch.push({
        PutRequest: {
          Item: {
            followerAlias: followerAlias,
            followeeAlias: SPECIAL_USER_ALIAS,
            timestamp: Date.now()
          }
        }
      });
    }
    
    const params: BatchWriteCommandInput = {
      RequestItems: {
        Follows: batch
      }
    };
    
    await docClient.send(new BatchWriteCommand(params));
    console.log(`Created followers ${i} to ${Math.min(i + BATCH_SIZE - 1, TOTAL_USERS - 1)}`);
  }
  
  console.log("Follower creation complete!");
}

/**
 * Main function to run the database population
 */
async function populateDatabase() {
  try {
    console.log("Starting database population...");
    
    // Create users first
    await createUsers();
    
    // Then create follow relationships
    await createFollowers();
    
    console.log("Database population complete!");
    console.log(`Created ${TOTAL_USERS} users`);
    console.log(`User ${SPECIAL_USER_ALIAS} has ${TOTAL_USERS - 1} followers`);
    
  } catch (error) {
    console.error("Error populating database:", error);
  }
}

// Run the population script
populateDatabase();