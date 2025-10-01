import React, { useState } from 'react';
import { Card, CardContent, Typography, Button, TextField, Box, CircularProgress } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';

const DoubtClarification = () => {
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  const handleSendMessage = async () => {
    if (chatInput.trim() === '' || isTyping) return;

    const userMessage = { sender: 'student', text: chatInput };
    // Add user message and a placeholder for the AI's response
    setChatMessages(prev => [...prev, userMessage, { sender: 'ai', text: '' }]);
    setChatInput('');
    setIsTyping(true);

    try {
      const response = await fetch('http://localhost:8000/api/groq-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: chatInput }),
      });

      if (!response.body) return;

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        const chunk = decoder.decode(value, { stream: true });
        
        // Process the server-sent events
        const lines = chunk.split('\n\n');
        for (const line of lines) {
            if (line.startsWith('data: ')) {
                const jsonString = line.substring(6);
                if (jsonString) {
                    try {
                        const parsedData = JSON.parse(jsonString);
                        if (parsedData.chunk === "[DONE]") {
                            setIsTyping(false);
                            return;
                        }
                        // Update the last AI message with the new chunk
                        setChatMessages(prev => {
                            const lastMessage = prev[prev.length - 1];
                            const updatedLastMessage = { ...lastMessage, text: lastMessage.text + parsedData.chunk };
                            return [...prev.slice(0, -1), updatedLastMessage];
                        });
                    } catch (e) {
                        // Ignore parsing errors for incomplete JSON
                    }
                }
            }
        }
      }

    } catch (error) {
      console.error("Failed to fetch AI stream:", error);
      setChatMessages(prev => [...prev, { sender: 'ai', text: 'Sorry, an error occurred.' }]);
      setIsTyping(false);
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" color="primary" gutterBottom>
          Ask Aura (AI Tutor)
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            mb: 2,
            height: 400,
            overflowY: 'auto',
            border: '1px solid #333',
            borderRadius: 2,
            p: 2,
          }}
        >
          {chatMessages.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 4 }}>
              Ask me anything! e.g., "Explain recursion in a simple way"
            </Typography>
          )}
          {chatMessages.map((msg, index) => (
            <Box
              key={index}
              sx={{
                alignSelf: msg.sender === 'student' ? 'flex-end' : 'flex-start',
                backgroundColor: msg.sender === 'student' ? 'rgba(0, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                p: 1.5,
                borderRadius: 2,
                maxWidth: '80%',
              }}
            >
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{msg.text}</Typography>
              {isTyping && msg.sender === 'ai' && index === chatMessages.length - 1 && (
                 <CircularProgress size={16} sx={{ ml: 1, verticalAlign: 'middle' }} />
              )}
            </Box>
          ))}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Ask a question..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyPress={(e) => (e.key === 'Enter' ? handleSendMessage() : null)}
            size="small"
            disabled={isTyping}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleSendMessage}
            startIcon={<SendIcon />}
            disabled={isTyping}
          >
            Send
          </Button>
        </Box>
        {/* ... (keep the live mentor session button) ... */}
      </CardContent>
    </Card>
  );
};

export default DoubtClarification;