import React, { useEffect, useState, useMemo } from "react";
import { fetchMemberStats, getIssues } from "../api/gitlabStats";

const TEAM = [
  {
    name: "Meghana Chinta",
    photo: "https://placehold.co/240x240?text=Meghana",
    bio: "Full-stack and data pipeline lead. Focused on scraping pipelines, data modeling, and React UX polish.",
    responsibilities: [
      "Scrapers for RIDB + AllTrails",
      "Frontend architecture (React + Bootstrap)",
      "About page & site polish",
    ],
    gitlab: { username: "maggy.chinta", email: "maggy.chinta@gmail.com" },
  },
  {
    name: "Noga Rosenberg",
    photo: "https://placehold.co/240x240?text=Noga",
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
  },
  {
    name: "Asrith Sreeram",
    photo: "https://placehold.co/240x240?text=Asrith",
    bio: "Search, filter, and sort systems. Implements fast, Google-like search with highlighting.",
    responsibilities: [
      "Search index + highlighting",
      "Client-side filters & pagination",
      "Performance profiling",
    ],
    gitlab: { username: "AsrithSreeram", email: "asrithsreeram@gmail.com" },
  },
  {
    name: "William R. Wu",
    photo: "https://placehold.co/240x240?text=William",
    bio: "DevOps & CI. Maintains GitLab CI, pipelines, code formatters, and deploys to AWS/GCP.",
    responsibilities: [
      "GitLab CI pipelines",
      "Infra (AWS/GCP) + HTTPS",
      "Monitoring & error budgets",
    ],
    gitlab: { username: "wuwil1216", email: "william@example.edu" },
  },
    {
    name: "Aarish Rajwani",
    photo: "https://placehold.co/240x240?text=Aarish",
    bio: "about me:",
    responsibilities: [
      "Responsibilities 1",
      "Responsibilities 2",
      "Responsibilities 3",
    ],
    gitlab: { username: "AarishRajwani", email: "aarishrajwani1@gmail.com" },
  }
];

function About() {
  const [contributors, setContributors] = useState([]);
  const [issuesByUser, setIssuesByUser] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const contribs = await fetchMemberStats(); // commits per contributor
        setContributors(contribs || []);

        // fetch issues per user in parallel
        const results = await Promise.all(
          TEAM.map(async (m) => {
            const issues = await getIssues(m.gitlab.username);
            return [m.gitlab.username, issues];
          })
        );
        setIssuesByUser(Object.fromEntries(results));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // fast lookup by contributor name (case-insensitive)
  const contribByName = useMemo(() => {
    const map = new Map();
    (contributors || []).forEach((c) => {
      map.set((c.name || "").toLowerCase(), c);
    });
    return map;
  }, [contributors]);

  const totalCommits = useMemo(
    () =>
      (contributors || []).reduce(
        (sum, c) => sum + (Number(c?.commits) || 0),
        0
      ),
    [contributors]
  );

  const totalIssues = useMemo(
    () =>
      Object.values(issuesByUser || {}).reduce(
        (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
        0
      ),
    [issuesByUser]
  );

  return (
    <>
      {/* Page container to match Splash styling */}
      <div className="container py-5">
        <h1 className="mb-4">About the Team</h1>

        {/* Totals summary */}
        <div
          className="alert alert-secondary d-flex justify-content-between align-items-center"
          role="alert"
        >
          <div className="fw-semibold mb-0">Project Summary</div>
          <div>
            <span className="badge bg-success me-2">
              Commits: {totalCommits}
            </span>
            <span className="badge bg-info text-dark">
              Issues: {totalIssues}
            </span>
          </div>
        </div>

        {loading && (
          <div className="text-center my-4">
            <div
              className="spinner-border"
              role="status"
              aria-label="Loading..."
            />
          </div>
        )}

        {/* Team grid */}
        <div className="row g-4">
          {TEAM.map((member) => {
            const contributor = contribByName.get(member.name.toLowerCase());
            const commits = contributor ? Number(contributor.commits) || 0 : 0;
            const userIssues = issuesByUser[member.gitlab.username] || [];

            return (
              <div className="col-12 col-md-6 col-lg-4" key={member.name}>
                <div className="card shadow-sm h-100">
                  <img
                    src={member.photo}
                    alt={`${member.name} headshot`}
                    className="card-img-top"
                    style={{ objectFit: "cover", height: 240 }}
                  />
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title mb-1">{member.name}</h5>
                    <p className="card-text text-muted">{member.bio}</p>

                    <div className="d-flex gap-2 mb-3">
                      <span className="badge bg-success">
                        Commits: {commits}
                      </span>
                      <span className="badge bg-info text-dark">
                        Issues: {userIssues.length}
                      </span>
                    </div>

                    <h6 className="mb-2">Responsibilities</h6>
                    <ul className="list-group list-group-flush mb-3">
                      {member.responsibilities.map((r) => (
                        <li key={r} className="list-group-item">
                          {r}
                        </li>
                      ))}
                    </ul>

                    {userIssues.length > 0 && (
                      <>
                        <h6 className="mb-2">Recent Issues</h6>
                        <ul className="list-unstyled small mb-0">
                          {userIssues.slice(0, 3).map((iss) => (
                            <li key={iss.id}>• {iss.title}</li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer like Splash */}
      <footer className="bg-dark text-light text-center py-3 mt-5">
        <p className="mb-0">Fit in Nature</p>
      </footer>
    </>
  );
}

export default About;
