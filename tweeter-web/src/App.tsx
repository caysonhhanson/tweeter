import "./App.css";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import Login from "./components/authentication/login/Login";
import Register from "./components/authentication/register/Register";
import MainLayout from "./components/mainLayout/MainLayout";
import Toaster from "./components/toaster/Toaster";
import ItemScroller from "./components/mainLayout/ItemScroller";
import useUserInfo from "./components/userInfo/UserInfoHook";
import { FolloweePresenter } from "./presenter/user/FolloweePresenter";
import { FollowerPresenter } from "./presenter/user/FollowerPresenter";
import { FeedPresenter } from "./presenter/status/FeedPresenter";
import { StoryPresenter } from "./presenter/status/StoryPresenter";
import StatusItem from "./components/statusItem/StatusItem";
import UserItem from "./components/userItem/UserItem";
import { User, Status } from "tweeter-shared";
import { UserItemView } from "./presenter/user/UserItemPresenter";
import { StatusItemView } from "./presenter/status/StatusItemPresenter";

const App = () => {
  const { currentUser, authToken } = useUserInfo();

  const isAuthenticated = (): boolean => {
    return !!currentUser && !!authToken;
  };

  return (
    <div>
      <Toaster position="top-right" />
      <BrowserRouter>
        {isAuthenticated() ? (
          <AuthenticatedRoutes />
        ) : (
          <UnauthenticatedRoutes />
        )}
      </BrowserRouter>
    </div>
  );
};

const AuthenticatedRoutes = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Navigate to="/feed" />} />
        <Route 
          path="feed" 
          element={
            <ItemScroller<Status, StatusItemView>
              key="feed"
              presenterGenerator={(view) => new FeedPresenter(view)}
              itemComponentGenerator={(status) => <StatusItem status={status} />}
            />
          } 
        />
        <Route 
          path="story" 
          element={
            <ItemScroller<Status, StatusItemView>
              key="story"
              presenterGenerator={(view) => new StoryPresenter(view)}
              itemComponentGenerator={(status) => <StatusItem status={status} />}
            />
          } 
        />
        <Route
          path="followees"
          element={
            <ItemScroller<User, UserItemView>
              key="followees"
              presenterGenerator={(view) => new FolloweePresenter(view)}
              itemComponentGenerator={(user) => <UserItem value={user} />}
            />
          }
        />
        <Route
          path="followers"
          element={
            <ItemScroller<User, UserItemView>
              key="followers"
              presenterGenerator={(view) => new FollowerPresenter(view)}
              itemComponentGenerator={(user) => <UserItem value={user} />}
            />
          }
        />
        <Route path="logout" element={<Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/feed" />} />
      </Route>
    </Routes>
  );
};

const UnauthenticatedRoutes = () => {
  const location = useLocation();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<Login originalUrl={location.pathname} />} />
    </Routes>
  );
};

export default App;