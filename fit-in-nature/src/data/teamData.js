// src/data/teamData.js

import meghana from "../media/meg_pic.JPG";
import noga from "../media/noga_pic.PNG";
import asrith from "../media/asrith_pic.PNG";
import william from "../media/william_pic.JPG";
import aarish from "../media/aarish_pic.JPG";

const TEAM = [
  {
    name: "Meghana Chinta",
    photo: meghana,
    bio: "Junior at UT Austin.",
    responsibilities: [
      "Weather API feature addition",
      "SQLAchemy", 
      "Backend unit tests"
    ],
    gitlab: { username: "maggy.chinta", email: "maggy.chinta@gmail.com" },
    unitTests: 18,
  },
  {
    name: "Aarish Rajwani",
    photo: aarish,
    bio: "Junior at UT Austin.",
    responsibilities: [
      "API data extraction",
      "AWS deployment",
      "Postman documentation"
    ],
    gitlab: { username: "AarishRajwani", email: "aarishrajwani1@gmail.com" },
    unitTests: 0,
  },
  {
    name: "Noga Rosenberg",
    photo: noga,
    bio: "Junior at UT Austin.",
    responsibilities: [
      "Backend hosting", 
      "API data implementation", 
      "Data and code cleaning"
    ],
    gitlab: {
      username: "noga.rosenberg007",
      email: "noga.rosenberg007@gmail.com",
    },
    unitTests: 0,
  },
  {
    name: "Asrith Sreeram",
    photo: asrith,
    bio: "Junior at UT Austin.",
    responsibilities: [
      "Frontend unit/acceptance tests", 
      "Model pages", 
      "API data extraction"
    ],
    gitlab: { username: "AsrithSreeram", email: "asrithsreeram@gmail.com" },
    unitTests: 17,
  },
  {
    name: "William R. Wu",
    photo: william,
    bio: "Junior at UT Austin.",
    responsibilities: [
      "Splash page",
      "Design & UI/UX",
      "User Stories"
    ],
    gitlab: { username: "wuwil1216", email: "wuwil1216@gmail.com" },
    unitTests: 0,
  },
];

export default TEAM;
