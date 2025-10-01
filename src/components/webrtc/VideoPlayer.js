import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';

// --- Styled Components ---
const VideoContainer = styled.div`
  background-color: #1a1a1a;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.4);
  overflow: hidden;
  position: relative;
`;

const Video = styled.video`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const Controls = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 10px;
  display: flex;
  justify-content: center;
  gap: 15px;
`;

const ControlButton = styled.button`
  padding: 10px 15px;
  border: none;
  border-radius: 8px;
  background-color: ${props => props.active ? '#e74c3c' : '#3498db'};
  color: white;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.3s;

  &:hover {
    background-color: ${props => props.active ? '#c0392b' : '#2980b9'};
  }
`;

function VideoPlayer() {
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  useEffect(() => {
    // This effect will run once to get the user's camera and microphone
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(err => {
        console.error("Error accessing media devices.", err);
        alert("Could not access your camera and microphone. Please check permissions.");
      });
  }, []);

  const toggleMute = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getAudioTracks().forEach(track => track.enabled = !track.enabled);
      setIsMuted(!isMuted);
    }
  };
  
  const toggleVideo = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getVideoTracks().forEach(track => track.enabled = !track.enabled);
      setIsVideoOff(!isVideoOff);
    }
  };

  return (
    <VideoContainer>
      <Video ref={videoRef} autoPlay playsInline muted />
      <Controls>
        <ControlButton onClick={toggleMute} active={isMuted}>
          {isMuted ? 'Unmute' : 'Mute'}
        </ControlButton>
        <ControlButton onClick={toggleVideo} active={isVideoOff}>
          {isVideoOff ? 'Show Camera' : 'Hide Camera'}
        </ControlButton>
      </Controls>
    </VideoContainer>
  );
}

export default VideoPlayer;