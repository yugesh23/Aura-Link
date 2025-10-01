import React, { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../../context/SocketProvider";
import { useAuth } from "../../context/AuthContext"; // <-- Import useAuth
import { Container, Typography, TextField, Button, Box, CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import VideocamIcon from '@mui/icons-material/Videocam';

// --- Theme ---
const theme = createTheme({
  palette: {
    primary: { main: "#0fd7c3ff", contrastText: '#000' },
    secondary: { main: "#dc004e" },
    background: { default: '#f4f6f8' }
  },
});

const LobbyPage = () => {
  const { profile } = useAuth(); // <-- Get logged-in user's profile
  const [studentId, setStudentId] = useState("");
  const [room, setRoom] = useState("");

  const socket = useSocket();
  const navigate = useNavigate();

  // --- Automatically set the student ID from the profile ---
  useEffect(() => {
    if (profile) {
      setStudentId(profile.full_name || profile.student_id); // Use full name or fallback to ID
    }
  }, [profile]);
  // --------------------------------------------------------

  const handleSubmitForm = useCallback(
    (e) => {
      e.preventDefault();
      socket.emit("room:join", { studentId, room });
    },
    [studentId, room, socket]
  );

  const handleJoinRoom = useCallback(
    (data) => {
      const { room } = data;
      navigate(`/room/${room}`);
    },
    [navigate]
  );

  useEffect(() => {
    socket.on("room:join", handleJoinRoom);
    return () => {
      socket.off("room:join", handleJoinRoom);
    };
  }, [socket, handleJoinRoom]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container component="main" maxWidth="xs" sx={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: "10h" }}>
        <Box sx={{ padding: 4, borderRadius: 2, boxShadow: 3, backgroundColor: 'white', display: "flex", flexDirection: "column", alignItems: "center", width: '100%' }}>
          <VideocamIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
          <Typography component="h1" variant="h5" gutterBottom>Join Live Classroom</Typography>
          <Box component="form" onSubmit={handleSubmitForm} sx={{ mt: 1, width: '100%' }} noValidate>
            
            {/* --- Updated TextField for Student ID --- */}
            <TextField
              margin="normal"
              required
              fullWidth
              id="studentId"
              label="Your Name / ID"
              name="studentId"
              autoFocus
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              InputProps={{
                readOnly: true, // Make it read-only as it's set automatically
              }}
            />
            {/* ----------------------------------------- */}

            <TextField
              margin="normal"
              required
              fullWidth
              name="room"
              label="Room Number"
              type="text"
              id="room"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
            />
            <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, mb: 2, py: 1.5 }}>
              Join
            </Button>
          </Box>
        </Box>
      </Container>
    </ThemeProvider>
  );
};

export default LobbyPage;