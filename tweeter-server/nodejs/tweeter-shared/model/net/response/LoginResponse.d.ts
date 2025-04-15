import { TweeterResponse } from './TweeterResponse';
import { UserDTO } from '../../dto/UserDTO';
export interface LoginResponse extends TweeterResponse {
    user: UserDTO | null;
    token: string | null;
}
