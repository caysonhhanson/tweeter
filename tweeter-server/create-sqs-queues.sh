#!/bin/bash

# Create SQS queues for feed updates

# Function to create a queue if it doesn't exist
create_queue_if_not_exists() {
    echo "Creating $1 queue if it doesn't exist..."
    
    # Try to get queue URL - will fail if queue doesn't exist
    if aws sqs get-queue-url --queue-name $1 2>/dev/null; then
        echo "Queue $1 already exists, skipping creation."
    else
        # Create the queue
        aws sqs create-queue --queue-name $1
        echo "Queue $1 created successfully."
    fi
}

# Create the batch processing queue
create_queue_if_not_exists "tweeter-batch-processing-queue"

# Create the feed update queue
create_queue_if_not_exists "tweeter-feed-update-queue"

echo "SQS queues setup completed."

# Create environment file for lambdas
echo "Creating .env file with queue URLs..."

BATCH_QUEUE_URL=$(aws sqs get-queue-url --queue-name tweeter-batch-processing-queue --query 'QueueUrl' --output text)
FEED_QUEUE_URL=$(aws sqs get-queue-url --queue-name tweeter-feed-update-queue --query 'QueueUrl' --output text)

echo "FEED_UPDATE_QUEUE_URL=$FEED_QUEUE_URL" > .env
echo "BATCH_PROCESSING_QUEUE_URL=$BATCH_QUEUE_URL" >> .env

echo "Environment file created."

# Print instructions for Lambda environment variables
echo ""
echo "=================================================================="
echo "Don't forget to set these environment variables in your Lambda functions:"
echo ""
echo "BatchProcessorLambda and PostStatusLambda:"
echo "BATCH_PROCESSING_QUEUE_URL=$BATCH_QUEUE_URL"
echo ""
echo "FeedUpdateLambda and BatchProcessorLambda:"
echo "FEED_UPDATE_QUEUE_URL=$FEED_QUEUE_URL"
echo "=================================================================="