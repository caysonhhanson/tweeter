import { TweeterRequest } from './TweeterRequest';

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  alias: string;
  password: string;
  imageBytes: string;
  imageFileExtension: string;
}