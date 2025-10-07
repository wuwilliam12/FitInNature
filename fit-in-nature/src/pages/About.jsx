import React, { useEffect, useState, useMemo } from "react";
import { fetchMemberStats, getIssuesAuthored, getIssuesClosed,
  getIssuesAssigned, getIssuesClosedAssigned } from "../api/gitlabStats";
import TEAM from "../data/teamData";

import Navigation from "./components/Navigation";
import Footer from "./components/Footer";

function norm(s) {
  return (s || "").toLowerCase().trim();
}

function findContributorForMember(member, contributors) {
  const wantName = norm(member.name);
  const wantEmail = norm(member.gitlab?.email);
  const wantUser = norm(member.gitlab?.username);

  let found = contributors.find((c) => norm(c.email) === wantEmail);
  if (found) return found;

  found = contributors.find((c) => norm(c.name) === wantName);
  if (found) return found;

  found = contributors.find((c) => norm(c.name) === wantUser);
  if (found) return found;

  const loose = (s) => norm(s).replace(/\./g, "").replace(/\s+/g, " ");
  found = contributors.find((c) => loose(c.name) === loose(member.name));
  if (found) return found;

  return null;
}

function About() {
  const [contributors, setContributors] = useState([]);
  const [issuesAuthoredByUser, setIssuesAuthoredByUser] = useState({});
  const [issuesClosedByUser, setIssuesClosedByUser] = useState({});
  const [issuesClosedAssignedByUser, setIssuesClosedAssignedByUser] = useState({});
  const [issuesAssignedByUser, setIssuesAssignedByUser] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const contribs = await fetchMemberStats();
        setContributors(contribs || []);

        const authoredResults = await Promise.all(
          TEAM.map(async (m) => {
            const issues = await getIssuesAuthored(m.gitlab.username);
            return [m.gitlab.username, issues];
          })
        );
        setIssuesAuthoredByUser(Object.fromEntries(authoredResults));

        const closedResults = await Promise.all(
          TEAM.map(async (m) => {
            const issues = await getIssuesClosed(m.gitlab.username);
            return [m.gitlab.username, issues];
          })
        );
        setIssuesClosedByUser(Object.fromEntries(closedResults));

        const closedAssignedResults = await Promise.all(
          TEAM.map(async (m) => {
            const issues = await getIssuesClosedAssigned(m.gitlab.username);
            return [m.gitlab.username, issues];
          })
        );
        setIssuesClosedAssignedByUser(Object.fromEntries(closedAssignedResults));

        const assignedResults = await Promise.all(
          TEAM.map(async (m) => {
            const issues = await getIssuesAssigned(m.gitlab.username);
            return [m.gitlab.username, issues];
          })
        );
        setIssuesAssignedByUser(Object.fromEntries(assignedResults));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const totalUnitTests = useMemo(
    () => TEAM.reduce((sum, m) => sum + (Number(m.unitTests) || 0), 0),
    []
  );

  const totalCommits = useMemo(
    () =>
      (contributors || []).reduce(
        (sum, c) => sum + (Number(c?.commits) || 0),
        0
      ),
    [contributors]
  );

  const totalAuthoredIssues = useMemo(
    () =>
      Object.values(issuesAuthoredByUser || {}).reduce(
        (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
        0
      ),
    [issuesAuthoredByUser]
  );

  const totalAssignedIssues = useMemo(
    () =>
      Object.values(issuesAssignedByUser || {}).reduce(
        (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
        0
      ),
    [issuesAssignedByUser]
  );

  const totalClosedAssignedIssues = useMemo(
    () =>
      Object.values(issuesClosedAssignedByUser || {}).reduce(
        (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
        0
      ),
    [issuesClosedAssignedByUser]
  );

  const totalClosedAuthoredIssues = useMemo(
    () =>
      Object.values(issuesClosedByUser || {}).reduce(
        (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
        0
      ),
    [issuesClosedByUser]
  );

  return (
    <>
      <Navigation />

      <div className="container my-5">
        {/* Project Overview */}
        <h1 className="mb-4 text-center">Project Overview</h1>
        <p>
          <strong>FitInNature</strong> helps low-income individuals reconnect
          with nature by finding affordable green spaces, events, and community
          programs near them. The site pulls in real-world data on parks,
          trails, and events, making it easy to discover nearby opportunities
          for outdoor activity and community engagement.
        </p>

        {/* Data Sources */}
        <div className="mt-5">
          <h2>Data Sources</h2>
          <p>
            We collect and integrate data from several public APIs and event
            platforms. Currently, only <strong>Geoapify</strong> is fully
            implemented.
          </p>
          <div className="list-group">
            <a
              href="https://www.geoapify.com/"
              target="_blank"
              rel="noreferrer"
              className="list-group-item list-group-item-action"
            >
              🌍 Geoapify API – Provides geolocation and green space data
              <br />
              <small className="text-muted">
                How we fetched: We called the Geoapify REST API by filtering for Austin location
                and for the following categories: leisure.park, national_park, entertainment.activity_park.
                 These results populate our <em>Green Spaces</em> model pages, showing
                all the local green spaces in Austin.
              </small>
            </a>

            <a
              href="https://www.alltrails.com/"
              target="_blank"
              rel="noreferrer"
              className="list-group-item list-group-item-action"
            >
              🥾 AllTrails – Hiking trail and park information
              <br />
              <small className="text-muted">
                Planned integration: would scrape trail and park listings for
                broader coverage.
              </small>
            </a>

            <a
              href="https://www.eventbrite.com/"
              target="_blank"
              rel="noreferrer"
              className="list-group-item list-group-item-action"
            >
              🎟️ Eventbrite – Local events and activities
              <br />
              <small className="text-muted">
                Planned integration: would scrape local outdoor and community
                event data.
              </small>
            </a>

            <a
              href="https://ridb.recreation.gov/docs#/"
              target="_blank"
              rel="noreferrer"
              className="list-group-item list-group-item-action"
            >
              🏞️ RIDB – Recreation.gov public lands and facilities database
              <br />
              <small className="text-muted">
                Planned integration: would provide official park and facility
                info.
              </small>
            </a>

            <a
              href="https://serpapi.com/google-events-api"
              target="_blank"
              rel="noreferrer"
              className="list-group-item list-group-item-action"
            >
              🔍 SerpAPI – Google Events API for live event listings
              <br />
              <small className="text-muted">
                Planned integration: would return live event data from Google
                search.
              </small>
            </a>
          </div>
        </div>

        {/* Tools */}
        <div className="mt-5">
          <h2>Tools Used</h2>
          <ul>
            <li>
              <strong>GitLab</strong> – Source control, collaboration, and CI/CD
              pipelines
            </li>
            <li>
              <strong>React</strong> – Frontend framework for building
              interactive UI
            </li>
            <li>
              <strong>REST APIs</strong> – Data integration from external
              sources (Geoapify, Eventbrite, etc.)
            </li>
            <li>
              <strong>AWS</strong> – Hosting, deployment, and cloud
              infrastructure
            </li>
            <li>
              <strong>Bootstrap</strong> – Styling and responsive layout for
              clean design
            </li>
          </ul>
        </div>

        {/* Links */}
        <div className="mt-5">
          <h2>Links</h2>
          <div className="d-flex flex-wrap gap-3">
            <a
              href="https://gitlab.com/noga.rosenberg007/cs373-fall-2025-55085_05"
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline-dark"
            >
              📂 GitLab Repository
            </a>
            <a
              href="https://www.postman.com/security-architect-16135226/idb1-public-workspace/collection/ectsfiu/idb1-fit-in-nature"
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline-primary"
            >
              🔗 Postman API Workspace
            </a>
          </div>
        </div>

        {/* Team */}
        <h2 className="mt-5 mb-4 text-center">Meet the Team</h2>

        {/* Project Stats Summary */}
        <div className="alert alert-secondary" role="alert">
          <div className="row align-items-center gy-2">
            {/* Title */}
            <div className="col-12 col-md-auto fw-semibold text-center text-md-start mb-2 mb-md-0">
              Team Contributions
            </div>

            {/* Stats */}
            <div className="col text-center text-md-end">
              {[
                {
                  title: "Code",
                  badges: [
                    { label: "Commits", value: totalCommits, color: "primary", text: "light" },
                    { label: "Unit Tests", value: totalUnitTests, color: "warning", text: "dark" },
                  ],
                },
                {
                  title: "Authored Issues",
                  badges: [
                    { label: "Total", value: totalAuthoredIssues, color: "info", text: "light" },
                    { label: "Closed", value: totalClosedAuthoredIssues, color: "info-subtle", text: "dark" },
                  ],
                },
                {
                  title: "Assigned Issues",
                  badges: [
                    { label: "Total", value: totalAssignedIssues, color: "success", text: "light" },
                    { label: "Closed", value: totalClosedAssignedIssues, color: "success-subtle", text: "dark" },
                  ],
                },
              ].map((group, gi) => (
                <div
                  key={gi}
                  className="d-inline-flex flex-wrap align-items-center gap-2 mb-2 me-md-4"
                >
                  <span className="fw-semibold text-muted me-1">{group.title}:</span>
                  {group.badges.map((badge, bi) => (
                    <span
                      key={bi}
                      className={`badge bg-${badge.color} text-${badge.text}`}
                    >
                      {badge.label}: {badge.value}
                    </span>
                  ))}
                </div>
              ))}
            </div>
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
            // Contributor data
            const contributor = findContributorForMember(member, contributors || []);
            const commits = contributor ? Number(contributor.commits) || 0 : 0;

            // Issues data
            const userIssuesAuthored = issuesAuthoredByUser[member.gitlab.username] || [];
            const userIssuesClosed = issuesClosedAssignedByUser[member.gitlab.username] || [];

            return (
              <div className="col-12 col-md-6 col-lg-4" key={member.name}>
                <div className="card shadow-sm h-100">
                  {/* Profile Photo */}
                  <img
                    src={member.photo}
                    alt={`${member.name} headshot`}
                    className="card-img-top"
                    style={{
                      height: 240,
                      width: "100%",
                      objectFit: "contain",
                      objectPosition: "center",
                      backgroundColor: "#f8f9fa",
                    }}
                  />

                  {/* Card Body */}
                  <div className="card-body d-flex flex-column">
                    {/* Header */}
                    <h5 className="card-title mb-1">{member.name}</h5>
                    <p className="card-text text-muted">{member.bio}</p>

                    {/* Code Stats */}
                    <div className="d-flex flex-wrap gap-2 mb-3">
                      <span className="badge bg-primary text-light">
                        Commits: {commits}
                      </span>
                      <span className="badge bg-warning text-dark">
                        Unit Tests: {member.unitTests ?? 0}
                      </span>
                    </div>

                    {/* Issue Stats */}
                    <div className="d-flex flex-wrap gap-2 mb-3">
                      <span className="badge bg-info text-light">
                        Authored Issues: {userIssuesAuthored.length}
                      </span>
                      <span className="badge bg-success-subtle text-dark">
                        Closed Assigned Issues: {userIssuesClosed.length}
                      </span>
                    </div>

                    {/* Responsibilities */}
                    <h6 className="mb-2">Responsibilities</h6>
                    <ul className="list-group list-group-flush mb-3">
                      {member.responsibilities.map((r) => (
                        <li key={r} className="list-group-item">
                          {r}
                        </li>
                      ))}
                    </ul>

                    {/* Recently Authored Issues */}
                    {userIssuesAuthored.length > 0 && (
                      <>
                        <h6 className="mb-2">Recently Authored Issues</h6>
                        <ul className="list-unstyled small mb-3">
                          {userIssuesAuthored.slice(0, 3).map((iss) => (
                            <li key={iss.id}>• {iss.title}</li>
                          ))}
                        </ul>
                      </>
                    )}

                    {/* Recently Closed Issues */}
                    {userIssuesClosed.length > 0 && (
                      <>
                        <h6 className="mb-2">Recently Closed Assigned Issues</h6>
                        <ul className="list-unstyled small mb-0">
                          {userIssuesClosed.slice(0, 3).map((iss) => (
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

      <Footer />
    </>
  );
}

export default About;
