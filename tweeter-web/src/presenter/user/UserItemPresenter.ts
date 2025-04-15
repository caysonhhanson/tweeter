import { User } from "tweeter-shared";
import { PagedItemPresenter} from "../PagedItemPresenter";
import {View} from "../Presenter"
import { FollowService } from "../../model/service/FollowService";


export interface UserItemView extends View {
  addItems: (items: User[]) => void;
}

export abstract class UserItemPresenter extends PagedItemPresenter<User, FollowService> {
  protected createService(): FollowService{
      return new FollowService();
    }
}