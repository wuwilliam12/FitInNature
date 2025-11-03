const PROJECT_ID = 74669336;

const BASE = `https://gitlab.com/api/v4/projects/${encodeURIComponent(PROJECT_ID)}`;

export async function fetchMemberStats() {
  try {
    const res = await fetch(`${BASE}/repository/contributors?per_page=100`);
    if (!res.ok) throw new Error(`GitLab ${res.status}`);
    return await res.json(); // just return the raw contributors list
  } catch (e) {
    console.error('fetchMemberStats error:', e);
    return [];
  }
}

export async function getIssuesAuthored(username) {
  if (!username) return [];

  const perPage = 100;
  let page = 1;
  const all = [];

  try {
    /* eslint-disable-next-line no-constant-condition */
    while (true) {
      const url = `${BASE}/issues?state=all&author_username=${encodeURIComponent(
        username
      )}&per_page=${perPage}&page=${page}&order_by=created_at&sort=desc`;

      const res = await fetch(url);
      if (!res.ok) throw new Error(`GitLab ${res.status}`);

      const chunk = await res.json();
      all.push(...chunk);

      if (chunk.length < perPage) break; // last page
      page += 1;
    }
  } catch (e) {
    console.error('getIssuesAuthored error:', e);
  }

  return all;
}

export async function getIssuesClosed(username) {
  if (!username) return [];

  const perPage = 100;
  let page = 1;
  const all = [];

  try {
    /* eslint-disable-next-line no-constant-condition */
    while (true) {
      const url = `${BASE}/issues?state=closed&author_username=${encodeURIComponent(
        username
      )}&per_page=${perPage}&page=${page}&order_by=created_at&sort=desc`;

      const res = await fetch(url);
      if (!res.ok) throw new Error(`GitLab ${res.status}`);

      const chunk = await res.json();
      all.push(...chunk);

      if (chunk.length < perPage) break; // last page
      page += 1;
    }
  } catch (e) {
    console.error('getIssuesClosed error:', e);
  }

  return all;
}

export async function getIssuesAssigned(username) {
  if (!username) return [];

  const perPage = 100;
  let page = 1;
  const all = [];

  try {
    /* eslint-disable-next-line no-constant-condition */
    while (true) {
      const url = `${BASE}/issues?state=all&assignee_username=${encodeURIComponent(
        username
      )}&per_page=${perPage}&page=${page}&order_by=created_at&sort=desc`;

      const res = await fetch(url);
      if (!res.ok) throw new Error(`GitLab ${res.status}`);

      const chunk = await res.json();
      all.push(...chunk);

      if (chunk.length < perPage) break; // last page
      page += 1;
    }
  } catch (e) {
    console.error('getIssuesAssigned error:', e);
  }

  return all;
}

export async function getIssuesClosedAssigned(username) {
  if (!username) return [];

  const perPage = 100;
  let page = 1;
  const all = [];

  try {
    /* eslint-disable-next-line no-constant-condition */
    while (true) {
      const url = `${BASE}/issues?state=closed&assignee_username=${encodeURIComponent(
        username
      )}&per_page=${perPage}&page=${page}&order_by=created_at&sort=desc`;

      const res = await fetch(url);
      if (!res.ok) throw new Error(`GitLab ${res.status}`);

      const chunk = await res.json();
      all.push(...chunk);

      if (chunk.length < perPage) break; // last page
      page += 1;
    }
  } catch (e) {
    console.error('getIssuesClosedAssigned error:', e);
  }

  return all;
}
