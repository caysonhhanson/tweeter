import { UserDTO } from "./UserDTO";

export interface StatusDTO {
    post: string;
    user: UserDTO;
    timestamp: number;
  }