import React, { useEffect, useCallback, useState } from "react";
import { useParams } from 'react-router-dom'; // Import useParams
import ReactPlayer from "react-player";
import peer from "../../service/peer";
import { useSocket } from "../../context/SocketProvider";
import { useAuth } from "../../context/AuthContext"; // Import useAuth
import { Container, Typography, Button, Paper, Stack, CssBaseline, ThemeProvider, createTheme } from "@mui/material";

const theme = createTheme({
    palette: {
      primary: { main: "#0fd7c3", contrastText: '#000' },
      background: { default: '#212121', paper: '#424242' },
      text: { primary: '#ffffff' },
    },
});

const RoomPage = () => {
  const socket = useSocket();
  const { profile } = useAuth(); // Get the current user's profile
  const { roomId } = useParams(); // Get the room ID from the URL
  const [remoteSocketId, setRemoteSocketId] = useState(null);
  const [myStream, setMyStream] = useState();
  const [remoteStream, setRemoteStream] = useState();

  // --- NEW: Attendance check listener ---
  useEffect(() => {
    const handleAttendanceCheck = () => {
        const today = new Date().toISOString().slice(0, 10); // Format as YYYY-MM-DD
        socket.emit('attendance:present', { studentProfile: profile, date: today });
        alert('Your attendance has been marked!');
    };
    socket.on('attendance:check', handleAttendanceCheck);
    return () => {
        socket.off('attendance:check', handleAttendanceCheck);
    }
  }, [socket, profile]);
  // -----------------------------------

  // ... (keep handleUserJoined, handleCallUser, handleIncommingCall, etc. The same)
  const handleUserJoined = useCallback(({ email, id }) => {
    console.log(`Email ${email} joined room`);
    setRemoteSocketId(id);
  }, []);

  const handleCallUser = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: true,
    });
    const offer = await peer.getOffer();
    socket.emit("user:call", { to: remoteSocketId, offer });
    setMyStream(stream);
  }, [remoteSocketId, socket]);

  const handleIncommingCall = useCallback(
    async ({ from, offer }) => {
      setRemoteSocketId(from);
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: true,
      });
      setMyStream(stream);
      console.log(`Incoming Call`, from, offer);
      const ans = await peer.getAnswer(offer);
      socket.emit("call:accepted", { to: from, ans });
    },
    [socket]
  );

  const sendStreams = useCallback(() => {
    if (myStream) {
        for (const track of myStream.getTracks()) {
            peer.peer.addTrack(track, myStream);
        }
    }
  }, [myStream]);

  const handleCallAccepted = useCallback(
    ({ from, ans }) => {
      peer.setLocalDescription(ans);
      console.log("Call Accepted!");
      sendStreams();
    },
    [sendStreams]
  );
  
  const handleNegoNeeded = useCallback(async () => {
    const offer = await peer.getOffer();
    socket.emit("peer:nego:needed", { offer, to: remoteSocketId });
  }, [remoteSocketId, socket]);

  useEffect(() => {
    peer.peer.addEventListener("negotiationneeded", handleNegoNeeded);
    return () => {
      peer.peer.removeEventListener("negotiationneeded", handleNegoNeeded);
    };
  }, [handleNegoNeeded]);

  const handleNegoNeedIncomming = useCallback(
    async ({ from, offer }) => {
      const ans = await peer.getAnswer(offer);
      socket.emit("peer:nego:done", { to: from, ans });
    },
    [socket]
  );

  const handleNegoNeedFinal = useCallback(async ({ ans }) => {
    await peer.setLocalDescription(ans);
  }, []);
  
  useEffect(() => {
    peer.peer.addEventListener("track", async (ev) => {
      const remoteStream = ev.streams;
      console.log("GOT TRACKS!!");
      setRemoteStream(remoteStream[0]);
    });
  }, []);

  useEffect(() => {
    socket.on("user:joined", handleUserJoined);
    socket.on("incomming:call", handleIncommingCall);
    socket.on("call:accepted", handleCallAccepted);
    socket.on("peer:nego:needed", handleNegoNeedIncomming);
    socket.on("peer:nego:final", handleNegoNeedFinal);

    return () => {
      socket.off("user:joined", handleUserJoined);
      socket.off("incomming:call", handleIncommingCall);
      socket.off("call:accepted", handleCallAccepted);
      socket.off("peer:nego:needed", handleNegoNeedIncomming);
      socket.off("peer:nego:final", handleNegoNeedFinal);
    };
  }, [
    socket,
    handleUserJoined,
    handleIncommingCall,
    handleCallAccepted,
    handleNegoNeedIncomming,
    handleNegoNeedFinal,
  ]);

  const handleStartAttendance = () => {
    socket.emit('attendance:start', { roomId });
  };
  
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Stack spacing={4} alignItems="center">
          <Typography variant="h3" component="h1">Classroom: {roomId}</Typography>
          <Typography variant="h5" color={remoteSocketId ? "primary.main" : "text.secondary"}>
            {remoteSocketId ? "Connected" : "No one else in room"}
          </Typography>

          <Stack direction="row" spacing={2}>
            {remoteSocketId && <Button variant="contained" color="primary" onClick={handleCallUser}>CALL</Button>}
            {/* --- NEW: Admin-only attendance button --- */}
            {profile?.role === 'admin' && (
                <Button variant="contained" color="secondary" onClick={handleStartAttendance}>
                    Start Attendance
                </Button>
            )}
            {/* -------------------------------------- */}
          </Stack>

          {myStream && (
            <Paper elevation={3} sx={{ p: 2, width: '100%', maxWidth: '700px' }}>
              <Typography variant="h6">My Stream</Typography>
              <ReactPlayer playing muted height="400px" width="100%" url={myStream} />
            </Paper>
          )}

          {remoteStream && (
            <Paper elevation={3} sx={{ p: 2, width: '100%', maxWidth: '700px' }}>
              <Typography variant="h6">Remote Stream</Typography>
              <ReactPlayer playing muted height="400px" width="100%" url={remoteStream} />
            </Paper>
          )}
        </Stack>
      </Container>
    </ThemeProvider>
  );
};

export default RoomPage;