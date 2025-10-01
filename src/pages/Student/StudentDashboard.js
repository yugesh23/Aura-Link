import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getNotifications, getAttendanceSummary } from '../../api/supabase';
import styled from 'styled-components';

// Import your migrated components
import AttendanceSummary from '../../components/student/AttendanceSummary';
import AttendanceChart from '../../components/student/AttendanceChart';

// --- Styled Components ---
const DashboardWrapper = styled.div`
  font-family: 'Inter', sans-serif;
  padding: 40px;
`;

const DashboardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 30px;
  margin-top: 30px;
`;

const Section = styled.div`
  background-color: #1e1e1e;
  padding: 25px;
  border-radius: 10px;
`;

const SectionTitle = styled.h2`
  color: #ffffff;
  margin-top: 0;
  border-bottom: 1px solid #333;
  padding-bottom: 10px;
  margin-bottom: 20px;
`;

const NotificationList = styled.ul`
  list-style-type: none;
  padding: 0;
`;

const NotificationItem = styled.li`
  padding: 15px;
  border-bottom: 1px solid #333;

  &:last-child {
    border-bottom: none;
  }
`;

const WelcomeHeader = styled.h1`
    color: #ffffff;
`;

function StudentDashboard() {
  const { profile } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [attendance, setAttendance] = useState({ average: 0, entries: 0, chartData: [] });

  useEffect(() => {
    if (profile) {
      getNotifications().then(setNotifications);
      getAttendanceSummary(profile.id).then(setAttendance);
    }
  }, [profile]);

  if (!profile) return <div>Loading...</div>;

  return (
    <DashboardWrapper>
      <WelcomeHeader>Welcome, {profile.full_name}!</WelcomeHeader>
      
      <DashboardGrid>
        <Section>
          {/* CORRECTED: Using SectionTitle instead of <h2> */}
          <SectionTitle>📊 Attendance Overview</SectionTitle>
          <AttendanceSummary attendanceData={attendance} />
          <AttendanceChart attendanceData={attendance.chartData} />
        </Section>
        
        <Section>
          {/* CORRECTED: Using SectionTitle instead of <h2> */}
          <SectionTitle>🔔 Notifications</SectionTitle>
          {/* CORRECTED: Using NotificationList and NotificationItem */}
          <NotificationList>
            {notifications.length > 0 ? (
              notifications.map(notif => (
                <NotificationItem key={notif.id}>
                  <strong>{notif.title}</strong>: {notif.message}
                </NotificationItem>
              ))
            ) : (
              <p>No new notifications.</p>
            )}
          </NotificationList>
        </Section>
      </DashboardGrid>
    </DashboardWrapper>
  );
}

export default StudentDashboard;
