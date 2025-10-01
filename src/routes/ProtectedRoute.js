import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../layouts/AppLayout';

const ProtectedRoute = ({ role }) => {
  const { session, profile, loading } = useAuth();

  // While the context is checking for a session, show a loading message
  if (loading) {
    return <div>Loading...</div>;
  }
  
  // If no user is logged in after the check, redirect to the login page
  if (!session) {
    return <Navigate to="/" replace />;
  }
  
  // If a role is required and the user's role does not match, block access
  if (role && profile?.role !== role) {
    // This is a safeguard. If a student tries to access an admin URL manually,
    // they will be redirected.
    return <Navigate to="/" replace />;
  }

  // If all checks pass, show the page layout
  return <AppLayout />;
};

export default ProtectedRoute;