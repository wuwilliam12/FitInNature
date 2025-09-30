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

---

##  Member Name: William Wu

### Summary of AI Interactions:
**Tools Used:** ChatGPT, AI Overview (Google Search AI helper) 

**Debugging help:** When I was first setting up my environment to code, I ran into a bunch of issues with Node.js and npm not being called correctly, which ChatGPT gave advice on, and Google AI Overview provided links to resources for. It helped correct syntax issues and also explained specific error codes.

**Conceptual Clarification:** I am not very familiar with the syntax and commands that could be used in Makefiles other than the very basics, and it helped a lot to have ChatGPT explain the syntax and different commands I could use in my own. It also clarified React, JSX, and Bootstrap syntax.

**Code Improvement:** Since front end has a lot of code, it makes it somewhat difficult to catch all the little parts that can be streamlined down, or code that you no longer need. ChatGPT helped streamline my code and make it more readable. It also provided a lot of suggestions to my basic frameworks of webpages on how to make them more dynamic or interactive. 

**Reflection On Use:** I feel that using AI tools in my work has allowed me to have a clearer understanding of the React framework and the syntax of JSX. My programming process has become much more streamlined, with small issues quickly being caught via debugging help, and any confusion was quickly explained using AI tools. My code has improved readability, efficiency, and simplification as well.

### Evidence of Independent Work:
**Here is what I changed:**  
Before:  
```
<div className="row">
            <div
              className="col-12 d-flex align-items-center justify-content-center"
              style={{
                backgroundImage: `url(/img/row2.avif)`,

```

After:

```
<a className="row" href="/models/green_spaces">
            <div className="col-12 p-0">
              <div className="position-relative">
                <img
                  src="/img/row2.avif"

```

**What I learned:**  
Modulation tends to make styling easier. My first implementation of a picture with text in front for the Splash page was rather clunky and hard to style correctly. I look at how other people implemented similar components with help from Google AI Overview and used the same concepts of separating the image from the larger div into its own tag, so I could utilize the background for the effects that I wanted. 

---

## Member Name: Asrith Sreeram

**Tools Used:** ChatGPT

**Reflection On Use:** I was getting a `Cannot read properties of null (reading 'useRef')` error when trying to set up routing. I asked AI what was wrong with my setup. It explained that my code was mixing old React Router patterns and showed me how BrowserRouter and Routes work in v6.  

**Here is what I changed:**  
Before:  
```js
import { BrowserRouter as Router, Switch, Route } from "react-router-dom";

function App() {
  return (
    <Router>
      <Switch>
        <Route exact path="/" component={Splash} />
        <Route path="/about" component={About} />
      </Switch>
    </Router>
  );
}
```

After:

```js
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </Router>
  );
}
```

**What I learned:**  
In React Router v6, Routes replaces Switch, and each Route must use element={Component />} instead of component={Component}.


**Tools Used:** ChatGPT

**Reflection On Use:** At first, I hardcoded each Event card in the React component. While this was attainable for 3 events, it was very repetitive and not scalable for future phases when we would have multiple event instances. AI recommended that I store event data in a state array and use .map() to generate the Bootstrap cards dynamically.

**Here is what I changed:**  
Before:  
```js
<div className="row">
  <div className="col-md-4 mb-4">
    <div className="card h-100 shadow-sm">
      <div className="card-body">
        <h5 className="card-title">Guided Tour of the French Legation</h5>
        <ul className="list-unstyled">
          <li><strong>Date:</strong> 10/12/2025</li>
          <li><strong>Location:</strong> 802 San Marcos St, Austin, TX</li>
          <li><strong>Type:</strong> Historical, Cultural</li>
          <li><strong>Cost:</strong> Free</li>
        </ul>
      </div>
    </div>
  </div>
  {/* repeated again for other events */}
</div>
```

After:

```js
const [events] = useState([]);
{events.map((e, index) => (
    <div key={index} className="col-md-4 mb-4">
      <div className="card h-100 shadow-sm">
        <div className="card-body">
          <h5 className="card-title">{e.name}</h5>
          <ul className="list-unstyled">
            <li><strong>Date:</strong> {e.date}</li>
            <li><strong>Location:</strong> {e.location}</li>
            <li><strong>Type:</strong> {e.type}</li>
            <li><strong>Cost:</strong> {e.cost}</li>
          </ul>
        </div>
      </div>
    </div>
  ))}
```

**What I learned:**  
I learned that while hardcoding works for quick prototypes, it is not exactly future-proof and would require a lot of modifications in the next phases. By using .map() and useState, I can render any number of events with the same component structure and it allows me to create a framework that I will use when pulling events through an API call. 

--- 