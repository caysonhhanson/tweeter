export interface ImageDAO {
    /**
     * Uploads an image and returns its URL
     * @param imageBytes - The image data as bytes
     * @param fileExtension - The file extension (jpg, png, etc.)
     * @returns URL to the uploaded image
     */
    uploadImage(imageBytes: Uint8Array, fileExtension: string): Promise<string>;
  }