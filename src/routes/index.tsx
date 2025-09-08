import React from 'react';
import { createBrowserRouter } from 'react-router-dom';
import App from '../App';
import Dashboard from '../components/Dashboard';
import Sessions from '../components/Sessions';
import Availability from '../components/Availability';
import LandingPage from '../components/LandingPage';
import ClientBookingApp from '../components/ClientBookingApp';
import AdminTutorManager from '../components/AdminTutorManager';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <LandingPage />
      },
      {
        path: 'book/:tutorName',
        element: <ClientBookingApp />
      },
      {
        path: 'dashboard',
        element: <Dashboard />
      },
      {
        path: 'sessions',
        element: <Sessions />
      },
      {
        path: 'availability',
        element: <Availability />
      },
      {
        path: 'admin/tutors',
        element: <AdminTutorManager />
      }
    ]
  }
]);