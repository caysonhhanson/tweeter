import { ImageDAO } from "../../dao/ImageDAO";
import { S3Client, PutObjectCommand, ObjectCannedACL } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid";

export class S3ImageDAO implements ImageDAO {
  private readonly client: S3Client;
  private readonly bucketName = "tweeter-profile-images-cayson5";
  private readonly baseUrl = `https://${this.bucketName}.s3.amazonaws.com/`;

  constructor() {
    this.client = new S3Client({ region: "us-east-1" });
  }

  async uploadImage(imageBytes: Uint8Array, fileExtension: string): Promise<string> {
    // Generate a unique key for the image
    const key = `${uuidv4()}.${fileExtension}`;
    
    // Set up the upload parameters
    const params = {
      Bucket: this.bucketName,
      Key: key,
      Body: imageBytes,
      ContentType: this.getContentType(fileExtension)
    };
    
    // Upload the image
    await this.client.send(new PutObjectCommand(params));
    
    // Return the URL to the uploaded image
    return `${this.baseUrl}${key}`;
  }
  
  // Helper method to determine content type from file extension
  private getContentType(fileExtension: string): string {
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