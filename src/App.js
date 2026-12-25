import React, { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import './App.css';

//Widoki panelu administatora
// import Dashboard from './Dashboard/Dashboard';
import AdminLayout from './Layouts/AdminLayout';

import AdminPanel from './AdminView/AdminPanel';
import AdminComments from './AdminView/AdminPanelComments';
import GlobalAnnounce from './AdminView/GlobalAnnounce';
import ApprovePhotosPanel from './AdminView/ApprovePhotosPanel';
import AdminPanelTracks from './AdminView/AdminPanelTracks';
import AdminTrackView from './AdminView/AdminTrackView'


import UserPanel from './UserInterface/UserPanel';
import TrackCreation from './UserInterface/TrackCreation';
import Community from './UserInterface/Community'; 
import TrackPreview from './UserInterface/TrackPreview'; 
import TrackRide from './UserInterface/TrackRide';


// import PostsHistory from './AdminView/PostsHistory';
// import CreatePost from './AdminView/CreatePost';
// import CommentsMod from './AdminView/CommentsMod';
// import PostView from './AdminView/PostView';
// import PostEditView from './AdminView/PostEditView';


//Widok użytkownika
// import BlogList from './UserView/BlogList';
import UserLayout from './Layouts/UserLayout';
// import UserPostView from './UserView/PostView';
// import MyRecipies from './UserView/MyRecipies';
// import CreatePostUser from './UserView/CreatePost';
import Login from './Login/Login';
import Register from './Login/Register';

import Page from './Pages/Page';
// import Preferences from './Preferences/Preferences';
// import useToken from './useToken';
import ProtectedRoute from './ProtectedRoute/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';
function App() {
  return (
    <AuthProvider>
      <div className="wrapper">

        <BrowserRouter>
          <Routes>


            

          <Route path="/" element={<UserLayout />}>
   <Route index element={<Page />} /> 
      <Route path="/me" element= {<UserPanel/>} />
      <Route path="/track-create" element= {<TrackCreation/>} />
       <Route path="/community" element= {<Community/>} />
       <Route path="/tracks/:id" element={<TrackPreview />} />
       <Route path="/tracks/:id/ride" element={<TrackRide />} />
  {/* <Route path="post/:id" element={<UserPostView />} />
  <Route path="/my-recipies" element={<MyRecipies />} />
    <Route path="/create-recipie" element={<CreatePostUser />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} /> */}


</Route>

            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="users" element={<AdminPanel />} />
              <Route path="comments" element={<AdminComments />} />
              <Route path="photos" element={<ApprovePhotosPanel />} />
              <Route path="tracks" element={<AdminPanelTracks />} />

              <Route path="announce" element={<GlobalAnnounce />} />
                     <Route path="tracks/:id" element={<AdminTrackView />} />



              {/* <Route path="posts" element={<PostsHistory />} />
              <Route path="create" element={<CreatePost />} />
              <Route path="comments" element={<CommentsMod />} />
              <Route path="posts/:id" element={<PostView />} />
              <Route path="posts/edit/:id" element={<PostEditView />} /> */}
            </Route>

            {/* tymczasowe do testów */}
              <Route path="/login" element={<Login />} />


            <Route path="/register" element={<Register />} />

          </Routes>
        </BrowserRouter>
      </div>
    </AuthProvider>
  );
}

export default App;