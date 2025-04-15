import { TweeterRequest } from './TweeterRequest';
import { UserDTO } from '../../dto/UserDTO';
export interface PostStatusRequest extends TweeterRequest {
    post: string;
    user: UserDTO;
    timestamp: number;
}
