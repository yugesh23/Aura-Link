import React, { useState, useEffect } from 'react';
import { getSharedDocuments } from '../../api/supabase';
import styled from 'styled-components';

// --- Styled Components ---
const LibraryWrapper = styled.div`
  font-family: 'Inter', sans-serif;
  padding: 40px;
`;

const LibraryHeader = styled.h1`
  color: #333;
  border-bottom: 2px solid #ddd;
  padding-bottom: 20px;
`;

const DocumentTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 30px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  background-color: white;
  border-radius: 10px;
  overflow: hidden;
`;

const Th = styled.th`
  background-color: #f2f2f2;
  padding: 15px;
  text-align: left;
  font-size: 1.1em;
  color: #333;
`;

const Td = styled.td`
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
`;

const DownloadButton = styled.a`
  display: inline-block;
  padding: 8px 16px;
  background-color: #3498db;
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-weight: bold;
  transition: background-color 0.3s;

  &:hover {
    background-color: #2980b9;
  }
`;

function LibraryPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSharedDocuments().then(data => {
      setDocuments(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <p>Loading documents...</p>;

  return (
    <LibraryWrapper>
      <LibraryHeader>📚 Digital Resource Library</LibraryHeader>
      <p>Here you can find all the documents and resources shared by your instructor.</p>
      
      <DocumentTable>
        <thead>
          <tr>
            <Th>File Name</Th>
            <Th>Uploaded On</Th>
            <Th>Download</Th>
          </tr>
        </thead>
        <tbody>
          {documents.length > 0 ? (
            documents.map(doc => (
              <tr key={doc.id}>
                <Td>{doc.file_name}</Td>
                <Td>{new Date(doc.uploaded_at).toLocaleDateString()}</Td>
                <Td>
                  <DownloadButton href={doc.publicURL} target="_blank" rel="noopener noreferrer">
                    Download
                  </DownloadButton>
                </Td>
              </tr>
            ))
          ) : (
            <tr>
              <Td colSpan="3" style={{ textAlign: 'center' }}>No documents have been shared yet.</Td>
            </tr>
          )}
        </tbody>
      </DocumentTable>
    </LibraryWrapper>
  );
}

export default LibraryPage;