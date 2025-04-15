import { TweeterResponse } from './TweeterResponse';
import { UserDTO } from '../../dto/UserDTO';
export interface RegisterResponse extends TweeterResponse {
    user: UserDTO | null;
    token: string | null;
}
