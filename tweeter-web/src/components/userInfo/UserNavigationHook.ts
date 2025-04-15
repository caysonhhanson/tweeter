import { useState } from "react";
import useToastListener from "../toaster/ToastListenerHook";
import useUserInfo from "./UserInfoHook";
import { UserNavigationPresenter, UserNavigationView } from "../../presenter/user/UserNavigationPresenter";

interface NavigationHook {
    navigateToUser: (event: React.MouseEvent) => Promise<void>;
}

const useUserNavigation = (): NavigationHook => {
    const { displayErrorMessage } = useToastListener();
    const { setDisplayedUser, currentUser, authToken } = useUserInfo();

    // Create the view implementation
    const view: UserNavigationView = {
        displayErrorMessage,
        setDisplayedUser
    };

    // Create the presenter
    const [presenter] = useState(new UserNavigationPresenter(view));

    const navigateToUser = async (event: React.MouseEvent): Promise<void> => {
        presenter.navigateToUser(event, authToken!, currentUser!);
    };

    return { navigateToUser };
};

export default useUserNavigation;