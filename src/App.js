import React from 'react';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute';

// --- Import all your pages ---
import LandingPage from './components/LandingPage'; // <-- Import the new Landing Page
import AuthPage from './pages/AuthPage';
import StudentDashboard from './pages/Student/StudentDashboard';
import AdminDashboard from './pages/Admin/AdminDashboard';
import LobbyPage from './pages/common/Lobby.jsx';
import RoomPage from './pages/common/Room.jsx';
import LibraryPage from './pages/Student/LibraryPage';
import ProfilePage from './pages/Student/ProfilePage';
import VirtualLabPage from './pages/Student/VirtualLabPage';
import DoubtClarificationPage from './pages/Student/DoubtClarificationPage';

function App() {
  return (
    <Routes>
      {/* --- UPDATED: Public Routes --- */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage />} />

      {/* --- Student Protected Routes --- */}
      <Route element={<ProtectedRoute role="student" />}>
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/live-classroom" element={<LobbyPage />} />
        <Route path="/student/library" element={<LibraryPage />} />
        <Route path="/student/profile" element={<ProfilePage />} />
        <Route path="/student/virtual-lab" element={<VirtualLabPage />} />
        <Route path="/student/doubts" element={<DoubtClarificationPage />} />
      </Route>

      {/* --- Admin Protected Routes --- */}
      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Route>
      
      {/* --- Generic Protected Routes (for both roles) --- */}
      <Route element={<ProtectedRoute />}>
         <Route path="/live-classroom" element={<LobbyPage />} />
         <Route path="/room/:roomId" element={<RoomPage />} />
      </Route>

      <Route path="*" element={<h1>404: Page Not Found</h1>} />
    </Routes>
  );
}

export default App;