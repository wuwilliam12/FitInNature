import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect, useState, createContext } from "react";
import { Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast"

import Navigation from "./pages/components/Navigation";

import Splash from "./pages/Splash";
import About from "./pages/About";

import Centers from "./pages/visitor_centers/Centers";
import Green_Spaces from "./pages/green_spaces/Green_Spaces";
import Green_Space_Instance from "./pages/green_spaces/instances/Green_Space_Instance";
import Events from "./pages/activities_events/Events";
import Event_Instance from "./pages/activities_events/instances/Event_Instance";
import ProfilePage, {ForgotPassword, LoginPage, SignUpPage} from "./pages/ProfilePage";
import Footer from "./pages/components/Footer";
import Centers_Instance from "./pages/visitor_centers/instances/Centers_Instance";

import { UserProvider } from "./contexts/UserContext";

export const GreenSpacesContext = createContext();
export const EventsContext = createContext();
export const VisitorCentersContext = createContext();


function App() {
  const [spaces, setSpaces] = useState([]);
  const [spacesLoading, setSpacesLoading] = useState(true);

  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  const [visitorCenters, setVisitorCenters] = useState([]);
  const [visitorCentersLoading, setVisitorCentersLoading] = useState(true);

  // ---------- Fetch green spaces ----------
  useEffect(() => {
    const fetchGreenSpaces = async () => {
      try {
        const baseUrl = process.env.NODE_ENV === 'production'
          ? 'https://cs373-backend.fitinnature.me'
          : 'http://localhost:8080';
        const url = `${baseUrl}/api/green-spaces?page=1&per_page=500`;
        const res = await fetch(url);
        const json = await res.json();

        const mapped = (json.items || []).map((p) => ({
          name: p.name || "Untitled Park",
          address: p.address || "Address not available",
          cost: p.cost || "Free",
          hours: p.hours || "See park website for details",
          location: p.location || "Unavailable",
          phone: p.contactphone || "N/A",
          email: p.contactemail || "N/A",
          designation: p.designation || "N/A",
          description: `A ${p.type} with activities: ${p.activities || 'Various'}. Topics: ${p.topics || 'Various'}.`,
          parkCode: p.id.toString(),
          url: "#",
        }));

        setSpaces(mapped);
      } catch (e) {
        console.error("Error fetching green spaces:", e);
      } finally {
        setSpacesLoading(false);
      }
    };
    fetchGreenSpaces();
  }, []);

  useEffect(() => {
    const fetchActivitiesEvents = async () => {
      try {
        const baseUrl = process.env.NODE_ENV === 'production'
          ? 'https://cs373-backend.fitinnature.me'
          : 'http://localhost:8080';
        const url = `${baseUrl}/api/activities-events?page=1&per_page=1000`;
        const res = await fetch(url);
        const json = await res.json();

        const mapped = (json.items || []).map((ae) => ({
          id: ae.id.toString(),
          name: ae.name || "Untitled Activity/Event",
          category: ae.type || "Uncategorized",
          date: ae.date || "TBD",
          orgOrContact: "N/A",
          priceLabel: ae.cost === "Free" || ae.cost === 0 ? "Free" : "Paid",
          description: `Activity/Event at ${ae.location || "TBD"}.`,
        }));

        setEvents(mapped);
      } catch (e) {
        console.error("Error fetching activities/events:", e);
      } finally {
        setEventsLoading(false);
      }
    };
    fetchActivitiesEvents();
  }, []);

  useEffect(() => {
    const fetchVisitorCenters = async () => {
      try {
        const baseUrl = process.env.NODE_ENV === 'production'
          ? 'https://cs373-backend.fitinnature.me'
          : 'http://localhost:8080';
        const url = `${baseUrl}/api/visitor-centers?page=1&per_page=800`;
        const res = await fetch(url);
        const json = await res.json();

        const mapped = (json.items || []).map((vc) => ({
          id: vc.id.toString(),
          name: vc.name || "Untitled Visitor Center",
          state: vc.state || "N/A",
          location: vc.location || "Location not available",
          hours: vc.hours || "See website for details",
          amenities: vc.amenities || "Various amenities available",
          image_url: vc.image_url || null,
        }));



        setVisitorCenters(mapped);
      } catch (e) {
        console.error("Error fetching visitor centers:", e);
      } finally {
        setVisitorCentersLoading(false);
      }
    };
    fetchVisitorCenters();
  }, []);

  // Protected routes - makes sure users can't access pages where they need to be logged in
  function ProtectedRoute({ children }) {
    // Use jwt token to check if correct user
    const token = localStorage.getItem("jwt") || sessionStorage.getItem("jwt");
    if (!token) {
      return <Navigate to="/login" replace />;
    }
    return children;
  }

  return (
    <>
      <Toaster position="top-right" />
      <UserProvider> {/* User context to make universal */}
        <GreenSpacesContext.Provider value={{ spaces, loading: spacesLoading }}>
          <EventsContext.Provider value={{ events, loading: eventsLoading }}>
            <VisitorCentersContext.Provider value={{ visitorCenters, loading: visitorCentersLoading }}>
              <Router>
                <div className="app-shell">

                  <div className="app-navigation">
                    <Navigation />
                  </div>

                  <main className="app-main">
                    <Routes>
                      <Route path="/" element={<Splash />} />
                      <Route path="/about" element={<About />} />

                      <Route path="/models/visitor_centers" element={<Centers />} />
                      <Route path="/models/visitor_centers/instances/:centerId" element={<Centers_Instance />} />

                      <Route path="/models/green_spaces" element={<Green_Spaces />} />
                      <Route path="/models/green_spaces/instances/:spaceId" element={<Green_Space_Instance />} />

                      <Route path="/models/activities_events" element={<Events />} />
                      <Route path="/models/activities_events/instances/:eventId" element={<Event_Instance />} />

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
                      <Route path="/forgot_password" element={<ForgotPassword />} />
                    </Routes>

                  </main>

                  <div className="app-footer">
                    <Footer />
                  </div>

                </div>
              </Router>
            </VisitorCentersContext.Provider>
          </EventsContext.Provider>
        </GreenSpacesContext.Provider>
      </UserProvider>
    </>
  );
}



export default App;