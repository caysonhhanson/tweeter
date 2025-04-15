#!/bin/bash

BUCKET_NAME="tweeter-profile-images-cayson5"

# Check if bucket exists
if aws s3api head-bucket --bucket $BUCKET_NAME 2>/dev/null; then
    echo "Bucket $BUCKET_NAME already exists, skipping creation."
else
    echo "Creating bucket $BUCKET_NAME..."
    # Create the S3 bucket
    aws s3api create-bucket \
        --bucket $BUCKET_NAME \
        --region us-east-1

    # Configure public access settings
    aws s3api put-public-access-block \
        --bucket $BUCKET_NAME \
        --public-access-block-configuration "BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false"

    # Add a bucket policy for public read access
    aws s3api put-bucket-policy \
        --bucket $BUCKET_NAME \
        --policy '{
            "Version": "2012-10-17",
            "Statement": [
                {
                    "Sid": "PublicReadGetObject",
                    "Effect": "Allow",
                    "Principal": "*",
                    "Action": "s3:GetObject",
                    "Resource": "arn:aws:s3:::'$BUCKET_NAME'/*"
                }
            ]
        }'

    echo "S3 bucket created and configured for public read access."
fi