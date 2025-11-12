# AI Report

## Summary of AI Interactions:
### Tools used:
* ChatGPT

### Debugging help:
* Error explanation,
* Git help,
* Bug location,
* Runtime issues (CI mostly)

### Conceptual clarification
* Helped explain syntax
* Website hosting,
* API usage,
* CS concepts,
* APIs,
* Database operations,
* Reasoning behind standard practices for tools

### Code improvement
* Style
* Efficiency
* Readability
* Follow modern conventions
* Suggest code formats (BEM SCSS)

### Alternative approaches
* Front-end
* Unit tests
* Key storage

### Other
* Insert items at correct tabs/spacing (lots of layers make some changes hard to keep track of)
* Reformatting styles


## Reflection on Use:
### What specific improvements to your code or understanding came from this AI interaction?
Using AI was especially helpful in explaining all of the different technologies and how they connect and interact with each other. This was especially necessray since we sepnt a lot of time on reformatting and cleaning up the codebase. This cuase many issues to pop up like our old test cases failing due to how much we changed and AI helped easily debug these issues and also note incompatibility on tools we wanted to use. Furthermore, there was a lot of work needed to adhere to styles of miantaibility purpose like componentizing larger React files and organizing the directory into something more manageable.

### How did you decide what to keep or ignore from the AI’s suggestions?
We decided what to keep or ignore from the AI’s suggestions based on whether or not they fit the current needs/vision. For example, it offered a full revamp of out styling into straight SCSS, but since we prefer to have the ease of use of Boostrap, we ignored that add only used SCSS as a supplement.

### Did the AI ever produce an incorrect or misleading suggestion? How did you detect that?
Yes, and we detected it by double-checking, asking it to repeat certain answers to see if anything changes, asking it to explain the logic and point out specific contradictions, and by doing more in-depth research into the topic ourselves.

## Evidence of Independent Work
### Paste a before-and-after snippet (3–5 lines max) showing where you changed your own code in response to AI guidance.
Before:
```
if (q) {
   setQuery(q);
   fetchResults(q);
}
```

After:
```
if (!q) return;

setQuery(q);
const controller = new AbortController();
fetchResults(q, controller.signal);
```

### In 2–3 sentences, explain what you learned by making this change.
When I was asking for debugging help ChatGPT also suggested changing some of the logic in the cancel logic for the main serach page. Instead of using a boolean to track if a serach query was canceled and to handle that while fetching, the code now uses an abort controller. AbortController is standard JS Web API and we wouldn't have know about this otherwise, making the code easier to read, less prone to errors, and follow standard practices.

## Integrity Statement
"I confirm that the AI was used only as a helper (explainer, debugger, reviewer) and not as a code generator. All code submitted is my own work."