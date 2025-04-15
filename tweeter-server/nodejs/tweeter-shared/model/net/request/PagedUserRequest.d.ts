import { TweeterRequest } from './TweeterRequest';
import { UserDTO } from '../../dto/UserDTO';
export interface PagedUserRequest extends TweeterRequest {
    userAlias: string;
    pageSize: number;
    lastItem: UserDTO | null;
}
