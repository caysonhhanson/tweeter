import { TweeterResponse } from './TweeterResponse';
import { UserDTO } from '../../dto/UserDTO';
export interface PagedUserResponse extends TweeterResponse {
    items: UserDTO[] | null;
    hasMore: boolean;
}
