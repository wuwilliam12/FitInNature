import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect, useState, createContext } from "react";

import Splash from "./pages/Splash";
import About from "./pages/About";

import Communities from "./pages/communities_organizations/Communities";
import Communities_Instance1 from "./pages/communities_organizations/instances/Communities_Instance1";
import Communities_Instance2 from "./pages/communities_organizations/instances/Communities_Instance2";
import Communities_Instance3 from "./pages/communities_organizations/instances/Communities_Instance3";
import Green_Spaces from "./pages/green_spaces/Green_Spaces";
import Green_Space_Instance from "./pages/green_spaces/instances/Green_Space_Instance";
import Events from "./pages/events_programs/Events";
import Event_Instance from "./pages/events_programs/instances/Event_Instance";

export const GreenSpacesContext = createContext();
export const EventsContext = createContext();


function App() {
  const [spaces, setSpaces] = useState([]);
  const [spacesLoading, setSpacesLoading] = useState(true);

  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  const formatAddress = (addresses = []) => {
    const a =
      addresses.find((x) => x.type === "Physical") || addresses[0] || {};
    const lines = [a.line1, a.line2, a.line3]
      .filter(Boolean)
      .join(", ")
      .trim();
    const cityStateZip = [a.city, a.stateCode, a.postalCode]
      .filter(Boolean)
      .join(", ")
      .trim();
    return [lines, cityStateZip].filter(Boolean).join(", ");
  };

  const formatHours = (operatingHours = []) => {
    if (!operatingHours.length) return "See park website for details.";
    const oh = operatingHours[0];
    if (oh?.description) return oh.description;
    const std = oh?.standardHours || {};
    const days = [
      ["sunday", "Sun"],
      ["monday", "Mon"],
      ["tuesday", "Tue"],
      ["wednesday", "Wed"],
      ["thursday", "Thu"],
      ["friday", "Fri"],
      ["saturday", "Sat"],
    ]
      .map(([k, label]) => (std[k] ? `${label}: ${std[k]}` : null))
      .filter(Boolean)
      .join(" | ");
    return days || "See park website for details.";
  };

  const summarizeContacts = (contacts = {}) => {
    const phone =
      contacts.phoneNumbers?.find((p) => p.type?.toLowerCase() === "voice")
        ?.phoneNumber || contacts.phoneNumbers?.[0]?.phoneNumber || "N/A";
    const email =
      contacts.emailAddresses?.[0]?.emailAddress ||
      contacts.emailAddresses?.[0]?.email ||
      "N/A";
    return { phone, email };
  };

  const firstEntranceFee = (fees = []) => {
    const costStr = fees?.[0]?.cost;
    if (!costStr) return "Free";
    const n = Number(costStr);
    if (Number.isFinite(n)) return n === 0 ? "Free" : `$${n.toFixed(2)}`;
    return costStr;
  };

  // ---------- Fetch parks ----------
  useEffect(() => {
    const fetchParks = async () => {
      try {
        const url = `https://developer.nps.gov/api/v1/parks?limit=200&fields=addresses,entranceFees,operatingHours,contacts,description&api_key=${process.env.REACT_APP_NPS_API_KEY}`;
        const res = await fetch(url);
        const json = await res.json();

        const mapped = (json?.data || []).map((p) => {
          const contacts = summarizeContacts(p.contacts);
          return {
            name: p.fullName || p.name || "Untitled Park",
            address: formatAddress(p.addresses),
            cost: firstEntranceFee(p.entranceFees),
            hours: formatHours(p.operatingHours),
            contacts,
            description: p.description || "No description available.",
            parkCode: p.parkCode,
            url: p.url,
          };
        });

        setSpaces(mapped);
      } catch (e) {
        console.error("Error fetching parks:", e);
      } finally {
        setSpacesLoading(false);
      }
    };
    fetchParks();
  }, []);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const url = `https://developer.nps.gov/api/v1/events?limit=200&api_key=${process.env.REACT_APP_NPS_API_KEY}`;
        const res = await fetch(url);
        const json = await res.json();

        const mapped = (json?.data || []).map((ev) => {
          const id =
            ev.id ||
            ev.uuid ||
            `${(ev.title || "event").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${ev.datestart || "na"}`;

          const category =
            ev.category ||
            (Array.isArray(ev.categories) && ev.categories[0]) ||
            "Uncategorized";

          const orgOrContact =
            ev.organizationname || ev.contactname || ev.contactName || "N/A";

          const isFree =
            typeof ev.isfree === "boolean"
              ? ev.isfree
              : `${ev.isfree}`.toLowerCase() === "true";

          const date =
            ev.datestart ||
            ev.dates?.[0]?.date ||
            ev.times?.[0]?.timeStart ||
            "TBD";

          return {
            id,
            name: ev.title || "Untitled Event",
            category,
            date,
            orgOrContact,
            priceLabel: isFree ? "Free" : "Paid",
            description: ev.description || "No description available.",
          };
        });

        setEvents(mapped);
      } catch (e) {
        console.error("Error fetching events:", e);
      } finally {
        setEventsLoading(false);
      }
    };
    fetchEvents();
  }, []);

  return (
    <GreenSpacesContext.Provider value={{ spaces, loading: spacesLoading }}>
      <EventsContext.Provider value={{ events, loading: eventsLoading }}>
        <Router>
          <Routes>
            <Route path="/" element={<Splash />} />
            <Route path="/about" element={<About />} />

            <Route path="/models/communities_organizations" element={<Communities />} />
            <Route path="/models/communities_organizations/instances/Communities_Instance1" element={<Communities_Instance1 />} />
            <Route path="/models/communities_organizations/instances/Communities_Instance2" element={<Communities_Instance2 />} />
            <Route path="/models/communities_organizations/instances/Communities_Instance3" element={<Communities_Instance3 />} />

            <Route path="/models/green_spaces" element={<Green_Spaces />} />
            <Route path="/models/green_spaces/instances/:parkName" element={<Green_Space_Instance />} />

            <Route path="/models/events_programs" element={<Events />} />
            <Route path="/models/events_programs/instances/:eventId" element={<Event_Instance />} />
          </Routes>
        </Router>
      </EventsContext.Provider>
    </GreenSpacesContext.Provider>
  );
}

export default App;