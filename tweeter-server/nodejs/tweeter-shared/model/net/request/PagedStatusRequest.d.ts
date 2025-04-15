import { TweeterRequest } from './TweeterRequest';
import { StatusDTO } from '../../dto/StatusDTO';
export interface PagedStatusRequest extends TweeterRequest {
    userAlias: string;
    pageSize: number;
    lastItem: StatusDTO | null;
}
