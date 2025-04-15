#!/bin/bash

# Get queue ARNs
BATCH_QUEUE_URL=$(aws sqs get-queue-url --queue-name tweeter-batch-processing-queue --query 'QueueUrl' --output text)
FEED_QUEUE_URL=$(aws sqs get-queue-url --queue-name tweeter-feed-update-queue --query 'QueueUrl' --output text)

BATCH_QUEUE_ARN=$(aws sqs get-queue-attributes --queue-url $BATCH_QUEUE_URL --attribute-names QueueArn --query 'Attributes.QueueArn' --output text)
FEED_QUEUE_ARN=$(aws sqs get-queue-attributes --queue-url $FEED_QUEUE_URL --attribute-names QueueArn --query 'Attributes.QueueArn' --output text)

echo "Batch Processing Queue ARN: $BATCH_QUEUE_ARN"
echo "Feed Update Queue ARN: $FEED_QUEUE_ARN"

# Function to create Lambda event source mapping
create_event_source_mapping() {
    FUNCTION_NAME=$1
    QUEUE_ARN=$2
    BATCH_SIZE=$3
    
    echo "Creating event source mapping for $FUNCTION_NAME..."
    
    # Check if mapping already exists
    EXISTING_MAPPINGS=$(aws lambda list-event-source-mappings --function-name $FUNCTION_NAME --query "EventSourceMappings[?EventSourceArn=='$QUEUE_ARN'].UUID" --output text)
    
    if [ -z "$EXISTING_MAPPINGS" ]; then
        # Create the mapping
        aws lambda create-event-source-mapping \
            --function-name $FUNCTION_NAME \
            --event-source-arn $QUEUE_ARN \
            --batch-size $BATCH_SIZE \
            --enabled
        
        echo "Event source mapping created for $FUNCTION_NAME."
    else
        echo "Event source mapping already exists for $FUNCTION_NAME, skipping creation."
    fi
}

# Create event source mappings for our Lambda functions
create_event_source_mapping "BatchProcessorLambda" "$BATCH_QUEUE_ARN" 10
create_event_source_mapping "FeedUpdateLambda" "$FEED_QUEUE_ARN" 10

echo "SQS triggers setup completed."

# Print information about disabling triggers to save costs
echo ""
echo "=================================================================="
echo "IMPORTANT: To avoid unnecessary AWS charges when not testing, use:"
echo ""
echo "aws lambda update-event-source-mapping --uuid <mapping-uuid> --no-enabled"
echo ""
echo "To re-enable the trigger when needed:"
echo "aws lambda update-event-source-mapping --uuid <mapping-uuid> --enabled"
echo ""
echo "You can get the mapping UUIDs with:"
echo "aws lambda list-event-source-mappings"
echo "=================================================================="