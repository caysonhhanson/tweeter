import { TweeterRequest } from './TweeterRequest';
import { UserDTO } from '../../dto/UserDTO';
export interface UnfollowRequest extends TweeterRequest {
    followee: UserDTO;
}
