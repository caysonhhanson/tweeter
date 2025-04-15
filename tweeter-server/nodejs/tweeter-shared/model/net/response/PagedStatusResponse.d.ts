import { TweeterResponse } from './TweeterResponse';
import { StatusDTO } from '../../dto/StatusDTO';
export interface PagedStatusResponse extends TweeterResponse {
    items: StatusDTO[] | null;
    hasMore: boolean;
}
