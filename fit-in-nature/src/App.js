import './App.css';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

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


function App() {
  return (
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
  );
}



export default App;
