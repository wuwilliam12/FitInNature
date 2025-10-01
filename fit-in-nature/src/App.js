import './App.css';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect, useState, createContext } from "react";

import Splash from "./pages/Splash";
import About from "./pages/About";

import Communities from "./pages/communities_organizations/Communities";
import Communities_Instance1 from "./pages/communities_organizations/instances/Communities_Instance1";
import Communities_Instance2 from "./pages/communities_organizations/instances/Communities_Instance2";
import Communities_Instance3 from "./pages/communities_organizations/instances/Communities_Instance3";

import Green_Spaces from "./pages/green_spaces/Green_Spaces";
import Green_Spaces_Instance1 from "./pages/green_spaces/instances/Green_Spaces_Instance1";
import Green_Spaces_Instance2 from "./pages/green_spaces/instances/Green_Spaces_Instance2";
import Green_Spaces_Instance3 from "./pages/green_spaces/instances/Green_Spaces_Instance3";

import Events from "./pages/events_programs/Events";
import Events_Instance1 from "./pages/events_programs/instances/Events_Instance1";
import Events_Instance2 from "./pages/events_programs/instances/Events_Instance2";
import Events_Instance3 from "./pages/events_programs/instances/Events_Instance3";

// Create context for green spaces
export const GreenSpacesContext = createContext();

function App() {
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSpaces = async () => {
      const cacheKey = 'greenSpacesCache';
      const cacheExpiry = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

      // Check cache first
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < cacheExpiry) {
          setSpaces(data);
          setLoading(false);
          return;
        }
      }

      try {
        const response = await fetch(
          `https://api.geoapify.com/v2/places?categories=leisure.park,national_park,entertainment.activity_park&filter=place:5138805de59b6d58c05978c7c3d9be4e3e40f00101f901a2ba010000000000c0020692030641757374696e&limit=3&apiKey=${process.env.REACT_APP_API_KEY}`
        );
        const data = await response.json();

        const mapped = data.features.map((f) => ({
          name: f.properties.name || "N/A",
          address: f.properties.formatted || "N/A",
          operator: f.properties.operator || "N/A",
          county: f.properties.county || "N/A",
          coordinates: `${f.properties.lat}, ${f.properties.lon}` || "N/A",
          type: "Park",
        }));

        setSpaces(mapped);
        setLoading(false);

        // Cache the result
        localStorage.setItem(cacheKey, JSON.stringify({ data: mapped, timestamp: Date.now() }));

      } catch (error) {
        console.error("Error fetching green spaces:", error);
        setLoading(false);
      }
      
    };
    

    fetchSpaces();
  }, []);

  return (
    <GreenSpacesContext.Provider value={{ spaces, loading }}>
      <Router>
        <Routes>
          <Route path="/" element={<Splash />} />
          <Route path="/about" element={<About />} />

          <Route path="/models/communities_organizations" element={<Communities />} />
          <Route path="/models/communities_organizations/instances/Communities_Instance1" element={<Communities_Instance1 />} />
          <Route path="/models/communities_organizations/instances/Communities_Instance2" element={<Communities_Instance2 />} />
          <Route path="/models/communities_organizations/instances/Communities_Instance3" element={<Communities_Instance3 />} />

          <Route path="/models/green_spaces" element={<Green_Spaces />} />
          <Route path="/models/green_spaces/instances/Green_Spaces_Instance1" element={<Green_Spaces_Instance1 />} />
          <Route path="/models/green_spaces/instances/Green_Spaces_Instance2" element={<Green_Spaces_Instance2 />} />
          <Route path="/models/green_spaces/instances/Green_Spaces_Instance3" element={<Green_Spaces_Instance3 />} />

          <Route path="/models/events_programs" element={<Events />} />
          <Route path="/models/events_programs/instances/Events_Instance1" element={<Events_Instance1 />} />
          <Route path="/models/events_programs/instances/Events_Instance2" element={<Events_Instance2 />} />
          <Route path="/models/events_programs/instances/Events_Instance3" element={<Events_Instance3 />} />
        </Routes>
      </Router>
    </GreenSpacesContext.Provider>
  );
}

export default App;
