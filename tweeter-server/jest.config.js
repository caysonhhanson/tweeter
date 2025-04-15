module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      isolatedModules: true
    }]
  },
  moduleNameMapper: {
    '^@aws-sdk/client-sqs$': '<rootDir>/src/__mocks__/@aws-sdk/client-sqs',
    '^@aws-sdk/client-dynamodb$': '<rootDir>/src/__mocks__/@aws-sdk/client-dynamodb',
    '^@aws-sdk/lib-dynamodb$': '<rootDir>/src/__mocks__/@aws-sdk/lib-dynamodb'
  },
  testPathIgnorePatterns: ['/node_modules/', '/dist/'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  testMatch: ['**/__tests__/**/*.test.(ts|js)']
};
