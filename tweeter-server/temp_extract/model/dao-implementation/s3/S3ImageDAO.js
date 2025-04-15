"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.S3ImageDAO = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const uuid_1 = require("uuid");
class S3ImageDAO {
    client;
    bucketName = "tweeter-profile-images-cayson5";
    baseUrl = `https://${this.bucketName}.s3.amazonaws.com/`;
    constructor() {
        this.client = new client_s3_1.S3Client({ region: "us-east-1" });
    }
    async uploadImage(imageBytes, fileExtension) {
        // Generate a unique key for the image
        const key = `${(0, uuid_1.v4)()}.${fileExtension}`;
        // Set up the upload parameters
        const params = {
            Bucket: this.bucketName,
            Key: key,
            Body: imageBytes,
            ContentType: this.getContentType(fileExtension)
            // Remove the ACL parameter - it's not supported with bucket owner enforced
            // ACL: ObjectCannedACL.public_read  <- Remove this line
        };
        // Upload the image
        await this.client.send(new client_s3_1.PutObjectCommand(params));
        // Return the URL to the uploaded image
        return `${this.baseUrl}${key}`;
    }
    // Helper method to determine content type from file extension
    getContentType(fileExtension) {
        switch (fileExtension.toLowerCase()) {
            case 'jpg':
            case 'jpeg':
                return 'image/jpeg';
            case 'png':
                return 'image/png';
            case 'gif':
                return 'image/gif';
            default:
                return 'application/octet-stream';
        }
    }
}
exports.S3ImageDAO = S3ImageDAO;
