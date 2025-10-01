import React from 'react';
import styled from 'styled-components';
import { useAuth } from '../../context/AuthContext';
import VideoPlayer from '../../components/webrtc/VideoPlayer'; // We will create this next

// --- Styled Components ---
const ClassroomWrapper = styled.div`
  font-family: 'Inter', sans-serif;
  padding: 40px;
  background-color: #2c3e50; /* A darker background for a classroom feel */
  min-height: calc(100vh - 80px); /* Adjust based on your layout's header height if any */
`;

const ClassroomHeader = styled.h1`
  color: white;
  border-bottom: 2px solid #3498db;
  padding-bottom: 20px;
`;

const VideoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 20px;
  margin-top: 30px;
`;

const UserGreeting = styled.p`
    color: #bdc3c7;
    font-size: 1.2em;
`;

function LiveClassroomPage() {
  const { profile } = useAuth();

  return (
    <ClassroomWrapper>
      <ClassroomHeader>🔴 Live Smart Classroom</ClassroomHeader>
      <UserGreeting>
        Welcome, {profile?.full_name}! Your role is: <strong>{profile?.role}</strong>
      </UserGreeting>

      <VideoGrid>
        {/* The VideoPlayer component will handle the WebRTC logic */}
        <VideoPlayer />
      </VideoGrid>
    </ClassroomWrapper>
  );
}

export default LiveClassroomPage;