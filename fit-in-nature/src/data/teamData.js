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
      bio: "Full-stack and data pipeline lead. Focused on scraping pipelines, data modeling, and React UX polish.",
      responsibilities: [
        "Scrapers for RIDB + AllTrails",
        "Frontend architecture (React + Bootstrap)",
        "About page & site polish",
      ],
      gitlab: { username: "maggy.chinta", email: "maggy.chinta@gmail.com" },
      unitTests: 0,
    },
    {
      name: "Noga Rosenberg",
      photo: noga,
      bio: "Data quality & testing. Ensures scraping fidelity, dedupe, and comprehensive unit/acceptance tests.",
      responsibilities: [
        "Scrape verification & deduplication",
        "Jest + PyTest unit tests",
        "Selenium acceptance tests",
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
      bio: "Search, filter, and sort systems. Implements fast, Google-like search with highlighting.",
      responsibilities: [
        "Search index + highlighting",
        "Client-side filters & pagination",
        "Performance profiling",
      ],
      gitlab: { username: "AsrithSreeram", email: "asrithsreeram@gmail.com" },
      unitTests: 0,
    },
    {
      name: "William R. Wu",
      photo: william,
      bio: "DevOps & CI. Maintains GitLab CI, pipelines, code formatters, and deploys to AWS/GCP.",
      responsibilities: [
        "GitLab CI pipelines",
        "Infra (AWS/GCP) + HTTPS",
        "Monitoring & error budgets",
      ],
      gitlab: { username: "wuwil1216", email: "wuwil1216@gmail.com" },
      unitTests: 0,
    },
    {
      name: "Aarish Rajwani",
      photo: aarish,
      bio: "about me:",
      responsibilities: [
        "Postman Documentation",
        "RESTful API Integration",
        "Assist with pipeline maintenance",
      ],
      gitlab: { username: "AarishRajwani", email: "aarishrajwani1@gmail.com" },
      unitTests: 0,
    },
  ];
  
  export default TEAM;
  