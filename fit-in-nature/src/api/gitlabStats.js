const TOKEN = process.env.REACT_APP_GITLAB_TOKEN;
const PROJECT_ID = process.env.REACT_APP_GITLAB_PROJECT_ID;

const BASE = `https://gitlab.com/api/v4/projects/${encodeURIComponent(PROJECT_ID)}`;


export async function fetchMemberStats() {
    try {
        const headers = TOKEN ? { "PRIVATE-TOKEN": TOKEN } : undefined;
        const res = await fetch(`${BASE}/repository/contributors?per_page=100`, { headers });
        if (!res.ok) throw new Error(`GitLab ${res.status}`);
        return await res.json(); // just return the raw contributors list
      } catch (e) {
        console.error("fetchMemberStats error:", e);
        return [];
      }
}

export async function getIssues(username) {
    if (!username) return [];
    const headers = TOKEN ? { "PRIVATE-TOKEN": TOKEN } : undefined;
  
    const perPage = 100;
    let page = 1;
    const all = [];
  
    try {
      while (true) {
        const url = `${BASE}/issues?author_username=${encodeURIComponent(
          username
        )}&per_page=${perPage}&page=${page}&order_by=created_at&sort=desc`;
  
        const res = await fetch(url, { headers });
        if (!res.ok) throw new Error(`GitLab ${res.status}`);
  
        const chunk = await res.json();
        all.push(...chunk);
  
        if (chunk.length < perPage) break; // last page
        page += 1;
      }
    } catch (e) {
      console.error("getIssues error:", e);
    }
  
    return all;
  }

