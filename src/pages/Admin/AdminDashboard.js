import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../supabaseClient';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

// --- (Keep all your existing styled-components here, no changes needed) ---
const DashboardWrapper = styled.div`
  font-family: 'Inter', sans-serif;
  padding: 40px;
`;
const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px solid #ddd;
  padding-bottom: 20px;
`;
const WelcomeMessage = styled.h1`
  color: #333;
`;
const LogoutButton = styled.button`
  padding: 10px 20px;
  border-radius: 8px;
  border: none;
  background-color: #e74c3c;
  color: white;
  font-size: 1em;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.3s;

  &:hover {
    background-color: #c0392b;
  }
`;
const ContentArea = styled.div`
  margin-top: 30px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
`;
const Section = styled.div`
  background-color: #1e1e1e;
  padding: 25px;
  border-radius: 10px;
`;
const SectionTitle = styled.h2`
  color: #333;
  margin-top: 0;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
  margin-bottom: 20px;
`;
const Form = styled.form`
  display: flex;
  flex-direction: column;
`;
const Input = styled.input`
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  margin-bottom: 15px;
  font-size: 1em;
`;
const TextArea = styled.textarea`
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  margin-bottom: 15px;
  font-size: 1em;
  min-height: 100px;
  resize: vertical;
`;
const SubmitButton = styled.button`
  padding: 12px 20px;
  border-radius: 8px;
  border: none;
  background-color: #2ecc71;
  color: white;
  font-size: 1em;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.3s;

  &:hover {
    background-color: #27ae60;
  }
`;

function AdminDashboard() {
  const { profile, user } = useAuth(); // Get profile directly from the context
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  // REMOVED: The entire useEffect that was fetching the profile is now gone.
  // This was the source of the error.

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!title || !message) return alert("Please fill in both title and message.");
    
    const { error } = await supabase.from('notifications').insert([{ title, message, sent_by: user.id }]);
    
    if (error) {
      alert('Error sending notification: ' + error.message);
    } else {
      alert('Notification sent successfully!');
      setTitle('');
      setMessage('');
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const filePath = `public/${file.name}-${Date.now()}`;
    const { error: uploadError } = await supabase.storage.from('documents').upload(filePath, file);

    if (uploadError) return alert('Error uploading file: ' + uploadError.message);
    
    const { error: dbError } = await supabase.from('documents').insert([
      { file_name: file.name, file_path: filePath, uploaded_by: user.id }
    ]);
    
    if (dbError) return alert('Error saving document metadata: ' + dbError.message);

    alert('File uploaded and shared successfully!');
    event.target.value = null;
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  // This check now correctly waits for the AuthContext to provide the profile
  if (!profile) {
    return <div>Loading Admin Portal...</div>;
  }

  return (
    <DashboardWrapper>
      <Header>
        {/* Now this will display the correct admin name from the context */}
        <WelcomeMessage>Admin Portal ({profile.full_name})</WelcomeMessage>
        <LogoutButton onClick={handleLogout}>Logout</LogoutButton>
      </Header>

      <ContentArea>
        <Section>
          <SectionTitle>📣 Send a Notification</SectionTitle>
          <Form onSubmit={handleSendNotification}>
            <Input type="text" placeholder="Notification Title" value={title} onChange={e => setTitle(e.target.value)} required />
            <TextArea placeholder="Notification Message" value={message} onChange={e => setMessage(e.target.value)} required />
            <SubmitButton type="submit">Send to All Students</SubmitButton>
          </Form>
        </Section>
        
        <Section>
          <SectionTitle>📄 Share a Document</SectionTitle>
          <p>Upload a file to make it available for all students in their library.</p>
          <Input type="file" onChange={handleFileUpload} />
        </Section>
      </ContentArea>
    </DashboardWrapper>
  );
}

export default AdminDashboard;