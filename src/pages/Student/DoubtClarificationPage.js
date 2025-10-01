import React from 'react';
import styled from 'styled-components';
import DoubtClarification from '../../components/student/DoubtClarification';

const PageWrapper = styled.div`
  font-family: 'Inter', sans-serif;
  padding: 40px;
`;

const PageHeader = styled.h1`
  color: #333;
  border-bottom: 2px solid #ddd;
  padding-bottom: 20px;
`;

const DoubtClarificationPage = () => {
    return (
        <PageWrapper>
            <PageHeader>🤖 AI Doubt Clarification</PageHeader>
            <p>Have a question about a lecture? Ask our AI assistant for an instant answer.</p>
            <DoubtClarification />
        </PageWrapper>
    )
}

export default DoubtClarificationPage;