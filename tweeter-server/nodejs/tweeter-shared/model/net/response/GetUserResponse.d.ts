import { TweeterResponse } from './TweeterResponse';
import { UserDTO } from '../../dto/UserDTO';
export interface GetUserResponse extends TweeterResponse {
    user: UserDTO | null;
}
