import { TweeterRequest } from './TweeterRequest';
import { UserDTO } from '../../dto/UserDTO';
export interface FollowRequest extends TweeterRequest {
    followee: UserDTO;
}
