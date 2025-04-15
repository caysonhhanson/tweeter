import { TweeterRequest } from './TweeterRequest';
import { UserDTO } from '../../dto/UserDTO';
export interface IsFollowerRequest extends TweeterRequest {
    follower: UserDTO;
    followee: UserDTO;
}
