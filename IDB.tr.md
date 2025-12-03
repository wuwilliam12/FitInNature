# **Project #4: IDB3: Technical Report**

## **Section 1: General Info and Purpose/Motivation**

### **1.1: General**

GitLab Link: [https://gitlab.com/noga.rosenberg007/cs373-fall-2025-55085_05](https://gitlab.com/noga.rosenberg007/cs373-fall-2025-55085_05)

Postman/API Doc Link: [https://documenter.getpostman.com/view/9118343/2sB3WvLcwb](https://documenter.getpostman.com/view/9118343/2sB3WvLcwb)

### **1.2: Architecture**

The website’s architecture can be broken up into three major parts (all contained within Docker instances):

#### **1.21 Frontend:**

First, the front-end side is structured using basic React organization and is found in the src folder, which contains the JSX and CSS files of the webpages. The website uses the Bootstrap framework for SCSS. Routes are then organized into folders following how they are ordered on the website. Images and resources are stored in the public folder. Other utility/build files, such as the Makefile or gitignore, are found in the parent folder. Since much of the website is dynamically generated, much of the JSX describes templates for API calls to fill.

Our webpages mirror IMDb’s organization, with models and instances. Three model pages display cards that link directly to dynamically generated instance pages. We also include a splash page, about page, and profile page for logged-in users. Shared code is built into components that leverage props to vary content. The navigation bar provides fast access to all webpages. Contexts are also stored in a separate folder meant to prevent prop drilling.

#### **1.22 Backend:**

The backend uses a standard Flask structure with routes, models, and layers separating app logic from data handling. In terms of API calls, calls to retrieve reviews or from the three main models are described in the api file, while calls related to Users or requiring authentication are described in the auth file. The RESTful API we described in Postman is implemented in the same way. We also included HTTP error codes to ensure calls can be diagnosed easily. To integrate frontend and backend, we used REST-abiding calls using fetch. To update the database in the CI/CD pipeline, we use a seeding script to fill the database with initial values. We have also placed limits on database writes to ensure we don’t overuse our limited resources.

#### **1.23 Database:**

Our database was implemented and mapped using SQLAlchemy ORM via relational architecture (tables with fields and corresponding values, with relationships described through foreign keys).

![Database Architecture Diagram](./IDB.db.png)

##### **Main Models:**

- **VisitorCenter** - Represents our Model 1. Connected to GreenSpace and ActivityEvent through many-to-many relationships.
  - See [Visitor Center](#31-model-1-and-instances-visitor-centers) section for more details
- **GreenSpace** - Represents our Model 2. Connected to VisitorCenter and ActivityEvent through many-to-many relationships.
  - See [Green Spaces](#32-model-2-and-instances-green-spaces) section for more details
- **ActivityEvent** - Represents our Model 3. Connected to GreenSpace and VisitorCenter through many-to-many relationships. It is also connected to other models related to the User model.
  - See [Activity/Event](#33-model-3-and-instances-activitiesevents) section for more details

##### **Association Tables:**

- **GreenSpace and ActivityEvents** - Links GreenSpace and ActivityEvent records.
- **VisitorCenter and ActivityEvents** - Links GreenSpace and ActivityEvent records.
- **VisitorCenter and GreenSpaces** - Links GreenSpace and ActivityEvent records.

##### **Additional Models:**

- **User** - Represents a user, storing a username and password (hashed for minimal security) and is used to control models relating to user actions.
- **Review** - Represents a user-submitted review. Implements a polymorphic relationship (target_type, target_id) to make reviews on multiple models, specifically ActivityEvents and GreenSpaces.
- **Bookmark** - Tracks if a user has saved an ActivityEvent. There is a direct relationship between User and ActivityEvent for optimal retrieval.
- **Attendance** - Tracks if a user has attended an ActivityEvent. There is a direct relationship between User and ActivityEvent for optimal retrieval.

For the fully detailed diagram, see [PDF diagram](./IDB.db.pdf).

### **1.3: Purpose and Motivation**

FitInNature is a website created to spread awareness and promote accessibility to all that the National Parks have to offer to resource-limited individuals, ranging from those with low incomes to those who are historically marginalized or have limited access to nature. FitInNature helps you find a variety of green spaces, environmental preserves, and historical monuments across the US, along with the visitor resources and events each has to offer.

---

## **Section 2: User Stories**

### **2.2: User Story 11**

* **Story:** “As a visitor interested in National Park resources, I want to search for green spaces, visitor centers, or activities/events by name, so that I can quickly find a specific location or event I already know about.”
* **Implementation:** We added search functionality using name criteria on all pages. This is an option on the individual model pages and the general search page. Also, a bookmarking system allows users to keep track of events. (Estimated: 1 hr, Actual: 1 hr)

### **2.3: User Story 12**

* **Story:** “As a user trying to plan a trip near me, I want to filter green spaces, visitor centers, and events by my ZIP code, so that I can see only the options that are close to where I live or where I am traveling.”
* **Implementation:** For the individual model pages, we added a filter input box where you can input your ZIP code. Inputting your ZIP code into the filter section on the individual pages makes a distance stat pop up on the instance cards, allowing users to quickly see how far specific instances are from them. (Estimated: 1 hr, Actual: 2 hr)

### **2.4: User Story 13**

* **Story:** “As a user evaluating possible places to visit, I want to sort all spaces, centers, and events by distance from my location, so that I can choose the most convenient options.”
* **Implementation:** In the sort section, we have an option for users to sort activities and events by proximity. This makes all of the closest options appear at the front to make it easier for users to find close spaces, centers, and events. (Estimated: 5 hr, Actual: 4 hr)

### **2.5: User Story 14**

* **Story:** “As a budget-conscious user, I want to filter events by cost (e.g., free activities only), so that I can find experiences that fit within my financial limitations.”
* **Implementation:** In the advanced filters dropdown menu, there is the option to filter out paid activities for users with financial limitations. Also, you can select specific types of events like volunteer events that will likely be more cost-friendly. (Estimated: 1 hr, Actual: 1 hr)

### **2.6: User Story 15**

* **Story:** “As a user with specific needs (e.g., restrooms, accessibility, water, parking), I want to filter visitor centers by available amenities so that I can find locations that support my requirements.”
* **Implementation:** The amenities filter is listed in the visitor center filter dropdown menu, and all of the filterable amenities are listed in a checklist to make it easy for users to filter. There is also a filter summary that makes it easy to see what the search query is looking for (amenities especially). (Estimated: 4 hr, Actual: 3 hr)

---

## **Section 3: Models and Instances**

### **3.1: Model 1 and Instances: Visitor Centers**

**Estimated number of instances:** About 200 instances

**Attributes:**
- Name
- State
- Location
- Hours
- Amenities

**Attribute Connection:**
- Green Spaces: Visitor Centers associated with those specific Green Spaces
- Activities/Events: Visitor Centers associated with the Green Spaces where those specific Activities/Events are being held

**Media:** text, map, and website link

### **3.2: Model 2 and Instances: Green Spaces**

**Estimated number of instances:** About 400 instances

**Attributes:**
- Name
- State
- Location
- Activities
- Topics
- Entrance fees

**Attribute Connection:**
- Visitor Centers: Green Spaces that are associated with those specific Visitor Centers
- Activities/Events: Green Spaces where specific Activities/Events take place

**Media:** text, images, and maps

### **3.3: Model 3 and Instances: Activities/Events**

**Estimated number of instances:** About 1000 instances

**Attributes:**
- Name
- Location
- Time
- Date
- Type
- Cost

**Attribute Connection:**
- Visitor Centers: Activities/Events held in specific Green Spaces that are associated with those specific Visitor Centers
- Green Spaces: Activities/Events that take place in specific Green Spaces

**Media:** text, images, and a website link

---

## **Section 4: Toolchains and Hosting**

### **4.1: Toolchain**

- **GitLab** – Source control, collaboration, and CI/CD pipelines
- **React** – Frontend framework for building interactive UI
- **REST APIs** – Data integration from external sources
- **Bootstrap** – Styling and responsive layout for a clean design
- **Docker** – Container applications used on the frontend/backend
- **Web Framework:**
  - **Python** – Backend language
  - **Flask** – Web framework
  - **Flask-CORS** – Resource sharing
  - **SQLAlchemy** – ORM
- **Unit Testing:**
  - **Postman** – RESTful API unit tests
  - **Jest** – JavaScript unit tests (better suited for React)
  - **PyTest** – Python unit tests
  - **Selenium** – GUI acceptance tests

### **4.2: Hosting**

- **Namecheap** – Domain name ([fitinnature.me](http://fitinnature.me)) and DNS linking
- **AWS:**
  - **AWS Certificate Manager** – SSL certificate
  - **Amazon S3** – Bucket
  - **CloudFront** – Distribution
  - **Identity and Access Management (IAM)** – Permissions policies
- **Database:**
  - **MySQL** – Database management system (RDBMS)

---

## **Section 5: Challenges and Implementation Details**

### **5.1: Search**

We implemented search using a server-side implementation building off our new pagination implementation. We have made a separate API route for global search that scans through all the models and also implemented searching directly into the API call of the model pages. When one of the model pages calls for its instance data, it also applies the filters and sorts selected by the user. This makes all of the handling details on the backend side, hiding it from the user. Queries are optimized, cleanly separate tasks between backend and frontend, and make maintaining simpler and easier.

### **5.2: Pagination**

We have switched how our pagination works on our website from client-side to server-side. Now, only the requested amount of data to fill a page is requested, and the API call/backend handles the actual data. The client side only needs to calculate page/per page. The benefit of this strategy is that it uses fewer backend resources per request, less data being sent at a time, and also makes our implementation for searching and sorting easier. The most important thing is that it makes the website load much faster than before.

### **5.3: Database**

We implemented the database using SQLAlchemy ORM. To implement the tables that represent all the models, we generally followed a relational structure, with some caveats for certain smaller auxiliary models. Specifically for Reviews, we implemented a polymorphic relationship so it can be connected to any of the other models, but for now, only GreenSpaces and ActivityEvents. To securely store user passwords, we used Werkzeug to hash the password and store it. For the many-to-many relationships between the main models, we created association tables.

### **5.4: User Functionality**

Since this is a small project with a limited scope, we chose the least resource-intensive method of implementing users. We decided to use JWT tokens for logging/authentication since it was the easiest to implement (very little overhead), and security was not a major issue (all we store is a username/password combo - no sensitive information). Session-based login was a bit overkill, and we didn’t want to stress server resources since they are limited. We tied user authentication to protect certain areas like reviews, bookmarking, and submitting user-created events.

### **5.5: Data Visualization**

We implemented data visualizations using D3.js to create three distinct charts for our developer visualizations page. Initially, we attempted to use a word cloud for displaying visitor center amenities frequency, but encountered significant challenges with the d3-cloud library. The library frequently failed to place high-frequency words like "Restroom" (123 occurrences) due to size and dynamic constraints, and even with troubleshoot, it kept missing important data from being presented. To fix this, we pivoted to implementing a treemap visualization. The treemap proved far more effective, accurately representing all amenities through proportionally-sized rectangles with a color gradient indicating frequency. We tuned the layout to handle small cells by implementing dynamic font sizing, text wrapping, and a visible color scale.