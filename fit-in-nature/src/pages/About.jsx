import React, { useEffect, useState, useMemo } from "react";
import { fetchMemberStats, getIssues } from "../api/gitlabStats";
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
      <Navigation />

      <div className="container py-5">
        <h1 className="mb-4">About the Team</h1>
        <div
          className="alert alert-secondary d-flex justify-content-between align-items-center"
          role="alert"
        >
          <div className="fw-semibold mb-0">Project Summary</div>
          <div>
            <span className="badge bg-success me-2">
              Commits: {totalCommits}
            </span>
            <span className="badge bg-info text-dark me-2">
              Issues: {totalIssues}
            </span>
            <span className="badge bg-primary">
              Unit tests: {totalUnitTests}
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
            const contributor = findContributorForMember(
              member,
              contributors || []
            );
            const commits = contributor ? Number(contributor.commits) || 0 : 0;
            const userIssues = issuesByUser[member.gitlab.username] || [];

            return (
              <div className="col-12 col-md-6 col-lg-4" key={member.name}>
                <div className="card shadow-sm h-100">
                  <img
                    src={member.photo}
                    alt={`${member.name} headshot`}
                    className="card-img-top"
                    style={{
                      height: 240,
                      width: "100%",
                      objectFit: "contain",
                      objectPosition: "center",
                      backgroundColor: "#f8f9fa", // neutral backdrop for letterboxing
                    }}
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
                      <span className="badge bg-primary">
                        Unit tests: {member.unitTests ?? 0}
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

      <Footer />
    </>
  );
}

export default About;
