import React from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import Home from '../components/pages/Home';
import Signin from '../components/Auth/Signin';
import Signup from '../components/Auth/Signup';
import MovieDetails from '../components/Movie/MovieDetails';
import UserProfile from '../components/User/UserProfile'; // old
import Profile from '../components/pages/Profile'; // new
import PrivateRoute from './PrivateRoute';
import Search from '../components/pages/Search';
import NotFound from '../components/pages/NotFound';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route path="*" element={<NotFound />} />
        <Route index element={<Home />} />
        <Route path="signin" element={<Signin />} />
        <Route path="signup" element={<Signup />} />
        <Route path="movie/:movieId" element={<MovieDetails />} />
        <Route path="search" element={<Search />} />

        <Route element={<PrivateRoute />}>
          {/* <Route path="profile/" element={<UserProfile />} />
          <Route path="profile/:userId" element={<UserProfile />} /> */}  // old
          <Route path="profile/" element={<Profile />} />
          <Route path="profile/:userId" element={<Profile />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default AppRoutes; 