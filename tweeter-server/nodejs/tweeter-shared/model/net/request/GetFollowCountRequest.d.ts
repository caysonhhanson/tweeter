import { TweeterRequest } from './TweeterRequest';
export interface GetFollowCountRequest extends TweeterRequest {
    userAlias: string;
}
