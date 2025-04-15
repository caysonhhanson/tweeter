export interface View {
  displayErrorMessage: (message: string) => void;
}

export interface MessageView extends View {
  displayInfoMessage: (message: string, duration: number) => void;
  clearLastInfoMessage: () => void;
}

export interface LoadingView extends View {
  setIsLoading: (isLoading: boolean) => void;
}

export abstract class Presenter<V extends View = View> {
  protected _view: V;

  protected constructor(view: V) {
    this._view = view;
  }

  protected get view(): V {
    return this._view;
  }

  public async doFailureReportingOperation(
    operation: () => Promise<void>,
    operationDescription: string
  ): Promise<void> {
    try {
      await operation();
    } catch (error) {
      this.view.displayErrorMessage(
        `Failed to ${operationDescription} because of exception: ${error}`
      );
    }
  }
}

export abstract class LoadingPresenter<V extends LoadingView> extends Presenter<V> {
  protected async doLoadingOperation(
    operation: () => Promise<void>,
    operationDescription: string
  ): Promise<void> {
    try {
      this.view.setIsLoading(true);
      await operation();
    } catch (error) {
      this.view.displayErrorMessage(
        `Failed to ${operationDescription} because of exception: ${error}`
      );
    } finally {
      this.view.setIsLoading(false);
    }
  }
}

export abstract class MessagePresenter<V extends MessageView> extends Presenter<V> {
  protected async doMessageOperation(
    operation: () => Promise<void>,
    startMessage: string,
    successMessage?: string,
    successDuration?: number
  ): Promise<boolean> {
    try {
      this.view.displayInfoMessage(startMessage, 0);
      await operation();
      
      this.view.clearLastInfoMessage();
      
      if (successMessage) {
        this.view.displayInfoMessage(successMessage, successDuration || 2000);
      }
      
      return true;
    } catch (error) {
      this.view.displayErrorMessage(
        `Failed to perform operation because of exception: ${error}`
      );
      this.view.clearLastInfoMessage();
      return false;
    }
  }
}

export abstract class LoadingMessagePresenter<V extends LoadingView & MessageView> extends Presenter<V> {
  protected async doLoadingMessageOperation(
    operation: () => Promise<void>,
    startMessage: string,
    successMessage?: string,
    successDuration?: number
  ): Promise<boolean> {
    try {
      this.view.setIsLoading(true);
      this.view.displayInfoMessage(startMessage, 0);
      
      await operation();
      
      this.view.clearLastInfoMessage();
      
      if (successMessage) {
        this.view.displayInfoMessage(successMessage, successDuration || 2000);
      }
      
      return true;
    } catch (error) {
      this.view.displayErrorMessage(
        `Failed to perform operation because of exception: ${error}`
      );
      this.view.clearLastInfoMessage();
      return false;
    } finally {
      this.view.setIsLoading(false);
    }
  }
}