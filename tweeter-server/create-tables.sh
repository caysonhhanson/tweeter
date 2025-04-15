#!/bin/bash

# Function to create a table if it doesn't exist
create_table_if_not_exists() {
    echo "Creating $1 table if it doesn't exist..."
    
    # Check if the table exists
    if aws dynamodb describe-table --table-name $1 2>/dev/null; then
        echo "Table $1 already exists, skipping creation."
    else
        # Run the command passed as the second argument
        eval $2
        echo "Table $1 created successfully."
    fi
}

# Users table
create_table_if_not_exists "Users" "aws dynamodb create-table \
    --table-name Users \
    --attribute-definitions \
        AttributeName=alias,AttributeType=S \
    --key-schema \
        AttributeName=alias,KeyType=HASH \
    --provisioned-throughput \
        ReadCapacityUnits=5,WriteCapacityUnits=5"

# AuthTokens table
create_table_if_not_exists "AuthTokens" "aws dynamodb create-table \
    --table-name AuthTokens \
    --attribute-definitions \
        AttributeName=token,AttributeType=S \
    --key-schema \
        AttributeName=token,KeyType=HASH \
    --provisioned-throughput \
        ReadCapacityUnits=5,WriteCapacityUnits=5"

# Follows table (with GSI)
create_table_if_not_exists "Follows" "aws dynamodb create-table \
    --table-name Follows \
    --attribute-definitions \
        AttributeName=followerAlias,AttributeType=S \
        AttributeName=followeeAlias,AttributeType=S \
    --key-schema \
        AttributeName=followerAlias,KeyType=HASH \
        AttributeName=followeeAlias,KeyType=RANGE \
    --provisioned-throughput \
        ReadCapacityUnits=5,WriteCapacityUnits=5 \
    --global-secondary-indexes \
        \"[{\\\"IndexName\\\": \\\"followee-follower-index\\\",\\\"KeySchema\\\": [{\\\"AttributeName\\\":\\\"followeeAlias\\\",\\\"KeyType\\\":\\\"HASH\\\"}, {\\\"AttributeName\\\":\\\"followerAlias\\\",\\\"KeyType\\\":\\\"RANGE\\\"}], \\\"Projection\\\": {\\\"ProjectionType\\\": \\\"ALL\\\"}, \\\"ProvisionedThroughput\\\": {\\\"ReadCapacityUnits\\\": 5, \\\"WriteCapacityUnits\\\": 5}}]\""

# Statuses table
create_table_if_not_exists "Statuses" "aws dynamodb create-table \
    --table-name Statuses \
    --attribute-definitions \
        AttributeName=userAlias,AttributeType=S \
        AttributeName=timestamp,AttributeType=N \
    --key-schema \
        AttributeName=userAlias,KeyType=HASH \
        AttributeName=timestamp,KeyType=RANGE \
    --provisioned-throughput \
        ReadCapacityUnits=5,WriteCapacityUnits=5"

# Feeds table
create_table_if_not_exists "Feeds" "aws dynamodb create-table \
    --table-name Feeds \
    --attribute-definitions \
        AttributeName=userAlias,AttributeType=S \
        AttributeName=timestamp,AttributeType=N \
    --key-schema \
        AttributeName=userAlias,KeyType=HASH \
        AttributeName=timestamp,KeyType=RANGE \
    --provisioned-throughput \
        ReadCapacityUnits=5,WriteCapacityUnits=5"

echo "DynamoDB tables setup completed."