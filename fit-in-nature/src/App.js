import React from 'react';
import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect, useState, createContext } from 'react';
import { Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Navigation from './components/Navigation';
import Footer from './components/Footer';

import Splash from './pages/Splash';
import About from './pages/About';
import SearchPage from './pages/SearchPage';

import Visitor_Centers from './pages/visitor_centers/Visitor_Centers';
import Visitor_Center_Instance from './pages/visitor_centers/instances/Visitor_Center_Instance';
import Green_Spaces from './pages/green_spaces/Green_Spaces';
import Green_Space_Instance from './pages/green_spaces/instances/Green_Space_Instance';
import Activities_Events from './pages/activities_events/Activities_Events';
import Activity_Event_Instance from './pages/activities_events/instances/Activity_Event_Instance';

import ProfilePage from './pages/Profile/Profile';
import ForgotPasswordPage from './pages/Profile/ForgotPassword';
import LoginPage from './pages/Profile/Login';
import SignUpPage from './pages/Profile/SignUp';

import { UserProvider } from './contexts/UserContext';

export const GreenSpacesContext = createContext();
export const ActivitiesEventsContext = createContext();
export const VisitorCentersContext = createContext();

function App() {
  const [spaces, setSpaces] = useState([]);
  const [spacesLoading, setSpacesLoading] = useState(true);

  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  const [centers, setCenters] = useState([]);
  const [centersLoading, setCentersLoading] = useState(true);

  // ---------- Fetch green spaces ----------
  useEffect(() => {
    const fetchGreenSpaces = async () => {
      try {
        const baseUrl =
          process.env.NODE_ENV === 'production'
            ? 'https://cs373-backend.fitinnature.me'
            : 'http://localhost:8080';
        const url = `${baseUrl}/api/green-spaces?page=1&per_page=500`;
        const res = await fetch(url);
        const json = await res.json();

        const mapped = (json.items || []).map((p) => ({
          name: p.name || 'Untitled Park',
          address: p.address || 'Address not available',
          cost: p.cost || 'Free',
          hours: p.hours || 'See park website for details',
          location: p.location || 'Unavailable',
          phone: p.contactphone || 'N/A',
          email: p.contactemail || 'N/A',
          designation: p.designation || 'N/A',
          description: `A ${p.type} with activities: ${p.activities || 'Various'}. Topics: ${p.topics || 'Various'}.`,
          parkCode: p.id.toString(),
          url: '#',
        }));

        setSpaces(mapped);
      } catch (e) {
        console.error('Error fetching green spaces:', e);
      } finally {
        setSpacesLoading(false);
      }
    };
    fetchGreenSpaces();
  }, []);

  useEffect(() => {
    const fetchActivitiesEvents = async () => {
      try {
        const baseUrl =
          process.env.NODE_ENV === 'production'
            ? 'https://cs373-backend.fitinnature.me'
            : 'http://localhost:8080';
        const url = `${baseUrl}/api/activities-events?page=1&per_page=1000`;
        const res = await fetch(url);
        const json = await res.json();

        const mapped = (json.items || []).map((ae) => ({
          id: ae.id.toString(),
          name: ae.name || 'Untitled Activity/Event',
          category: ae.type || 'Uncategorized',
          date: ae.date || 'TBD',
          orgOrContact: 'N/A',
          priceLabel: ae.cost === 'Free' || ae.cost === 0 ? 'Free' : 'Paid',
          description: `Activity/Event at ${ae.location || 'TBD'}.`,
        }));

        setEvents(mapped);
      } catch (e) {
        console.error('Error fetching activities/events:', e);
      } finally {
        setEventsLoading(false);
      }
    };
    fetchActivitiesEvents();
  }, []);

  useEffect(() => {
    const fetchVisitorCenters = async () => {
      try {
        const baseUrl =
          process.env.NODE_ENV === 'production'
            ? 'https://cs373-backend.fitinnature.me'
            : 'http://localhost:8080';
        const url = `${baseUrl}/api/visitor-centers?page=1&per_page=800`;
        const res = await fetch(url);
        const json = await res.json();

        const mapped = (json.items || []).map((vc) => ({
          id: vc.id.toString(),
          name: vc.name || 'Untitled Visitor Center',
          state: vc.state || 'N/A',
          location: vc.location || 'Location not available',
          hours: vc.hours || 'See website for details',
          amenities: vc.amenities || 'Various amenities available',
          image_url: vc.image_url || null,
        }));

        setCenters(mapped);
      } catch (e) {
        console.error('Error fetching visitor centers:', e);
      } finally {
        setCentersLoading(false);
      }
    };
    fetchVisitorCenters();
  }, []);

  // Protected routes - makes sure users can't access pages where they need to be logged in
  function ProtectedRoute({ children }) {
    // Use jwt token to check if correct user
    const token = localStorage.getItem('jwt') || sessionStorage.getItem('jwt');
    if (!token) {
      return <Navigate to="/login" replace />;
    }
    return children;
  }

  return (
    <>
      <Toaster position="top-right" />
      <UserProvider>
        {' '}
        {/* User context to make universal */}
        <GreenSpacesContext.Provider value={{ spaces, loading: spacesLoading }}>
          <ActivitiesEventsContext.Provider value={{ events, loading: eventsLoading }}>
            <VisitorCentersContext.Provider value={{ centers, loading: centersLoading }}>
              <Router>
                <div className="app-shell">
                  <div className="app-navigation">
                    <Navigation />
                  </div>

                  <main className="app-main">
                    <Routes>
                      <Route path="/" element={<Splash />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/search" element={<SearchPage />} />

                      <Route path="/models/visitor_centers" element={<Visitor_Centers />} />
                      <Route
                        path="/models/visitor_centers/instances/:centerId"
                        element={<Visitor_Center_Instance />}
                      />

                      <Route path="/models/green_spaces" element={<Green_Spaces />} />
                      <Route
                        path="/models/green_spaces/instances/:spaceId"
                        element={<Green_Space_Instance />}
                      />

                      <Route path="/models/activities_events" element={<Activities_Events />} />
                      <Route
                        path="/models/activities_events/instances/:eventId"
                        element={<Activity_Event_Instance />}
                      />

                      {/* Protected routes */}
                      <Route
                        path="/profile"
                        element={
                          <ProtectedRoute>
                            <ProfilePage />
                          </ProtectedRoute>
                        }
                      />

                      {/* Unprotected routes */}
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/signup" element={<SignUpPage />} />
                      <Route path="/forgot_password" element={<ForgotPasswordPage />} />
                    </Routes>
                  </main>

                  <div className="app-footer">
                    <Footer />
                  </div>
                </div>
              </Router>
            </VisitorCentersContext.Provider>
          </ActivitiesEventsContext.Provider>
        </GreenSpacesContext.Provider>
      </UserProvider>
    </>
  );
}

export default App;
