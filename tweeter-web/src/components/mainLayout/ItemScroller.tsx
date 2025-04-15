import { useState, useEffect } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import useToastListener from "../toaster/ToastListenerHook";
import useUserInfo from "../userInfo/UserInfoHook";
import { AuthToken, User } from "tweeter-shared";
import { useStatusContext } from "../status/StatusContextual";

// Generic interface with two type parameters
interface Props<T, V> {
  presenterGenerator: (view: V) => ItemPresenter<T>;
  itemComponentGenerator: (item: T) => JSX.Element;
}

// This interface describes the minimum requirements for any presenter used with this component
interface ItemPresenter<T> {
  reset: () => void;
  hasMoreItems: boolean;
  loadMoreItems: (authToken: AuthToken, userAlias: string) => Promise<void>;
}

function ItemScroller<T, V>({ presenterGenerator, itemComponentGenerator }: Props<T, V>) {
  const { displayErrorMessage } = useToastListener();
  const [items, setItems] = useState<T[]>([]);
  const [newItems, setNewItems] = useState<T[]>([]);
  const [changedDisplayedUser, setChangedDisplayedUser] = useState(true);
  
  const { displayedUser, authToken } = useUserInfo();
  const { statusUpdated, resetStatusUpdate } = useStatusContext();

  // Initialize the component whenever the displayed user changes
  useEffect(() => {
    reset();
  }, [displayedUser]);

  // Load initial items whenever the displayed user changes
  useEffect(() => {
    if (changedDisplayedUser && displayedUser && authToken) {
      loadMoreItems();
    }
  }, [changedDisplayedUser, displayedUser, authToken]);

  // Listen for status updates and reload if needed
  useEffect(() => {
    if (statusUpdated && displayedUser && authToken) {
      reset();
      loadMoreItems();
      resetStatusUpdate();
    }
  }, [statusUpdated]);

  // Add new items whenever there are new items to add
  useEffect(() => {
    if (newItems && newItems.length > 0) {
      // Create a new array with all unique items
      // For User items, we use alias as the unique identifier
      // For Status items, we need to create a unique key based on user and timestamp
      const uniqueMap = new Map();
      
      // First add existing items to the map
      items.forEach(item => {
        const key = getItemKey(item);
        uniqueMap.set(key, item);
      });
      
      // Then add new items, overwriting any duplicates
      newItems.forEach(item => {
        const key = getItemKey(item);
        uniqueMap.set(key, item);
      });
      
      // Convert the map values back to an array
      setItems(Array.from(uniqueMap.values()));
    }
  }, [newItems]);

  // Generate a unique key for an item based on its type
  const getItemKey = (item: T): string => {
    if (isUser(item)) {
      // For User items, use the alias
      return item.alias;
    } else if (isStatus(item)) {
      // For Status items, use a combination of user alias and timestamp
      return `${item.user.alias}-${item.timestamp}`;
    }
    // Fallback to string representation (shouldn't happen)
    return JSON.stringify(item);
  };

  // Type guards to check what kind of item we're dealing with
  const isUser = (item: any): item is User => {
    return item && typeof item.alias === 'string';
  };

  const isStatus = (item: any): item is { user: User, timestamp: number } => {
    return item && 
      item.user && 
      typeof item.user.alias === 'string' && 
      typeof item.timestamp === 'number';
  };

  const reset = async () => {
    setItems([]);
    setNewItems([]);
    setChangedDisplayedUser(true);
    presenter.reset();
  };

  // Create the listener for the presenter
  const listener: any = {
    addItems: (newItems: T[]) => setNewItems(newItems),
    displayErrorMessage: displayErrorMessage
  };

  // Create the presenter using the generator function
  const [presenter] = useState(presenterGenerator(listener));

  const loadMoreItems = async () => {
    if (authToken && displayedUser) {
      await presenter.loadMoreItems(authToken, displayedUser.alias);
      setChangedDisplayedUser(false);
    }
  };

  return (
    <div className="container px-0 overflow-visible vh-100">
      <InfiniteScroll
        className="pr-0 mr-0"
        dataLength={items.length}
        next={loadMoreItems}
        hasMore={presenter.hasMoreItems}
        loader={<h4>Loading...</h4>}
      >
        {items.map((item, index) => (
          <div
            key={getItemKey(item)}
            className="row mb-3 mx-0 px-0 border rounded bg-white"
          >
            {itemComponentGenerator(item)}
          </div>
        ))}
      </InfiniteScroll>
    </div>
  );
}

export default ItemScroller;