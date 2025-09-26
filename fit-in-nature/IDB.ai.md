# AI Report

**Integrity Statement:** I confirm that the AI was used only as a helper (explainer, debugger, reviewer) and not as a code generator. All code submitted is my own work.

---

## Member Name: Meghana Chinta

**Tools Used:** ChatGPT  

**Reflection On Use:** AI was helpful for debugging GitLab API usage and cleaning up my React component. It suggested matching contributors by name first, but I realized email was more reliable, so I swapped the order in `findContributorForMember`. AI also showed me how to fetch both open and closed issues with `state=all`. Overall, I used AI as a guide but verified changes myself.  

**Here is what I changed:**  
Before:  
```js
found = contributors.find((c) => norm(c.name) === wantName);
```

After:

```js
found = contributors.find((c) => norm(c.email) === wantEmail);
```

**What I learned:**  
Email is a better unique identifier than name when linking GitLab commits to team members. I also learned how to adjust API parameters to get the full set of issues.
