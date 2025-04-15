import { AuthToken, User } from "tweeter-shared";
import { Presenter, View } from "./Presenter";


export const PAGE_SIZE = 10;

export interface PagedItemView<T> extends View {
  addItems: (newItems: T[]) => void;
}


export abstract class PagedItemPresenter<T, U> extends Presenter {
  protected _service: U;
  protected _hasMoreItems: boolean = true;
  protected _lastItem: T | null = null;

  public constructor(view: PagedItemView<T>) {
    super(view);
    this._service = this.createService();
  }

  protected abstract createService(): U;

  protected get service() {
    return this._service;
  }

  public reset(): void {
    this._lastItem = null;
    this._hasMoreItems = true;
  }

  public get hasMoreItems(): boolean {
    return this._hasMoreItems;
  }

  protected set hasMoreItems(value: boolean) {
    this._hasMoreItems = value;
  }

  protected get lastItem(): T | null {
    return this._lastItem;
  }

  protected set lastItem(value: T | null) {
    this._lastItem = value;
  }

  protected get view(): PagedItemView<T> {
    return super.view as PagedItemView<T>
  }

  protected abstract getItemDescription(): string;

  public async loadMoreItems(authToken: AuthToken, user: string): Promise<void> {
    await this.doFailureReportingOperation(async () => {
      const [newItems, hasMore] = await this.getMoreItems(authToken, user);
      
      this.hasMoreItems = hasMore;
      this.lastItem = newItems.length > 0 ? newItems[newItems.length - 1] : this.lastItem;
      this.view.addItems(newItems);
    }, this.getItemDescription());
  }

  protected abstract getMoreItems(
    authToken: AuthToken, 
    user: string,
  ): Promise<[T[], boolean]>;
}