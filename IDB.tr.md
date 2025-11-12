# **Project \#3: IDB2: Technical Report**

## **Section 1: General Info and Purpose/Motivation**

### **1.1: General**

GitLab Link: [https://gitlab.com/noga.rosenberg007/cs373-fall-2025-55085\_05](https://gitlab.com/noga.rosenberg007/cs373-fall-2025-55085_05)

Postman/API Doc Link: [https://www.postman.com/lively-moon-98878/fit-in-nature/collection/90xfott/idb2-fit-in-nature?action=share&creator=9118343 ](https://www.postman.com/lively-moon-98878/fit-in-nature/collection/90xfott/idb2-fit-in-nature?action=share&creator=9118343)

### **1.2: Architecture**

The website’s architecture can be broken up into three major parts (all contained within Docker instances):

#### 1.21 Frontend:

First, the front-end side is structured using basic React organization and is found in the src folder, which contains the JSX and CSS files of the webpages. The website uses the Bootstrap framework for CSS. Routes are then organized into folders following how they are ordered on the website. Images and resources are stored in the public folder. Other utility/build files, such as the Makefile or gitignore, are found in the parent folder. Since much of the website is dynamically generated, much of the JSX describes templates for API calls to fill. 

Our webpages mirror IMDb’s organization, with models and instances. Three model pages display cards that link directly to dynamically generated instance pages. We also include a splash page, about page, and profile page for logged-in users. Shared code is built into components that leverage props to vary content. The navigation bar provides fast access to all webpages. Contexts are also stored in a separate folder meant to prevent prop drilling. 

#### 1.22 Backend: 

The backend uses a standard Flask structure with routes, models, and layers separating app logic from data handling. In terms of API calls, calls to retrieve reviews or from the three main models are described in api file, while calls related to Users or requiring authentication are described in the auth file. The RESTful API we described in Postman is implemented in the same way. We also included HTTP error codes to ensure calls can be diagnosed easily. To integrate frontend and backend, we used REST abiding calls using fetch. To update the database in the CI/CD pipeline, we use a seeding script to fill the database with initial values. We have also placed limits on database writes to ensure we don’t overuse our limited resources.

#### 1.23 Database:

Our database was implemented and mapped using SQLAlchemy ORM via relational architecture (tables with fields and corresponding values, with relationships described through foreign keys).

![Database Architecture Diagram](./IDB.db.png)

##### Main Models:

- **VisitorCenter** \- Represents our Model 1\. Connected to GreenSpace and ActivityEvent through many-to-many relationships.  
  - See \[Green Spaces\](\#3.1:-model-1-and-instances:-visitor-centers) section for more details  
- **GreenSpace** \- Represents our Model 2\. Connected to VisitorCenter and ActivityEvent through many-to-many relationships.  
  - See \[Green Spaces\](\#3.2:-model-2-and-instances:-green-spaces) section for more details  
- **ActivityEvent** \- Represents our Model 3\. Connected to GreenSpace and VisitorCenter through many-to-many relationships. It is also connected to other models related to the User model.  
  - See \[Green Spaces\](\#3.2:-model-3-and-instances:-activity/events) section for more details

##### Association Tables:

- **GreenSpace and ActivityEvents** \- Links GreenSpace and ActivityEvent records.  
- **VisitorCenter and ActivityEvents** \- Links GreenSpace and ActivityEvent records.  
- **VisitorCenter and GreenSpaces** \- Links GreenSpace and ActivityEvent records.

##### Additional Models: 

- **User** \- Represents a user, storing a username and password (hashed for minimal security), and is used to control models relating to user actions.  
- **Review** \- Represents a user-submitted review. Implements a polymorphic relationship (target\_type, target\_id) to make reviews on multiple models, specifically ActivityEvents and GreenSpaces.  
- **Bookmark** \- Tracks if a user has saved an ActivityEvent. There is a direct relationship between User and ActivityEvent for optimal retrieval.  
- **Attendance** \- Tracks if a user has attended an ActivityEvent. There is a direct relationship between User and ActivityEvent for optimal retrieval.

For the fully detailed diagram, see [PDF diagram](./IDB.db.pdf).

### **1.3: Purpose and motivation**

FitInNature is a website created to spread awareness and promote accessibility to all that the National Parks have to offer to resource-limited individuals, ranging from those with low incomes to those who are historically marginalized or have limited access to nature. FitInNature helps you find a variety of green spaces, environmental preserves, and historical monuments across the US, along with the visitor resources and events each has to offer.

## 

## **Section 2: User Stories**

### **2.1: User Story 6**

* **Story:** “As a low-income individual, I do not own a car. I would appreciate something like a Google map integration for each location to get the distance times via different modes of transportation, e.g., walking, taking the bus, etcetera etcetera. This way, I can plan my arrival times for each event in advance.”  
* **Implementation:** There is an embedded map for locations, and the embedded information from the transportation API should give all the information necessary for planning. There is also a weather widget to ensure safe travels.

### **2.2: User Story 7**

* **Story:** “I cannot keep track of what events are going on. I may forget what events I might have signed up for, or which ones I was planning to go to. I would like to have a saved event list system so that I can view these events.”  
* **Implementation:** We have implemented a marking system for events where you can mark events as attended or saved. This list will appear in the user’s home profile page, where they can view all of the events. The markers will also have differently displayed icons that help differentiate marked events.

### **2.3: User Story 8**

* **Story:** “The social media profiles that a certain event has may be inaccessible to me. For example, they might have a Facebook page, but I don’t have a Facebook account, so I would rather not go through the hassle of having to make an account, etc. I would like some sort of way to communicate with them through the app. Include the Eventbrite page for organizations/communities for which it is applicable.”  
* **Implementation:** We have implemented links and contact information through phone numbers, email, and links to the website with more answers/contact information. Many normal social media accounts are not linked, and these provide more direct communication lanes.

### **2.4: User Story 9**

* **Story:** “As an event host, I might want to be able to post the events that I have organized at a public space. Because of this, I want to be able to have a feature that allows me to submit a form to have permissions to create event instances and add things like photos and videos.”  
* **Implementation:** We have added a form linked in the top right corner of the events modal page that allows for submissions of user events. The form includes input fields of all necessary details and also media. 

### **2.5: User Story 10**

* **Story:** “I would like to be able to use scale ratings to rate and review the places/events I go to so others in my community can gain valuable insights\! Through this feature, I would be able to connect with others in my community and maybe find people to go to events and green spaces with. In addition, I would be able to plan ahead and know where I would like to go.”  
* **Implementation:** We have implemented a review system/form that allows logged-in users to submit reviews on the instance pages of an event or green space. The reviews will be displayed at the bottom, with a total average count being displayed along with the cards of the individual reviews.

## 

## **Section 3: Models and Instances**

### **3.1: Model 1 and Instances: Visitor Centers**

**Estimated number of instances:** About 200 instances

**Attributes:**

* Name  
* State  
* Location  
* Hours  
* Amenities

**Attribute Connection:**

* Green Spaces: Visitor Centers associated with those specific Green Spaces  
* Activities/Events: Visitor Centers associated with the Green Spaces where those specific Activities/Events are being held

**Media:** text, map, and website link

### **3.2: Model 2 and Instances: Green Spaces**

**Estimated number of instances:** About 400 instances

**Attributes:**

* Name  
* State  
* Location  
* Activities  
* Topics  
* Entrance fees

**Attribute Connection:**

* Visitor Centers: Green Spaces that are associated with those specific Visitor Centers  
* Activities/Events: Green Spaces where specific Activities/Events take place.

**Media:** text, images, and maps

### **3.3: Model 3 and Instances: Activities/Events**

**Estimated number of instances:** About 1000 instances

**Attributes:**

* Name  
* Location  
* Time  
* Date  
* Type  
* Cost

**Attribute Connection:**

* Visitor Centers: Activities/Events held in specific Green Spaces that are associated with those specific Visitor Centers  
* Green Spaces: Activities/Events that take place in specific Green Spaces

**Media:** text, images, and a website link

## 

## **Section 4: Toolchains and Hosting**

### **4.1: Toolchain:**

* **GitLab** – Source control, collaboration, and CI/CD pipelines  
* **React** – Frontend framework for building interactive UI  
* **REST APIs** – Data integration from external sources (Geoapify, Eventbrite, etc.)  
* **Bootstrap** – Styling and responsive layout for a clean design  
* **Docker** – Container applications used on the frontend/backend   
* **Web Framework:**  
  * **Python** \- Backend language  
  * **Flask** \- Web framework  
  * **Flask-CORS** \- Resource sharing  
  * **SQLAlchemy** \- ORM   
* **Unit Testing:**  
  * **Postman** \- RESTful API unit tests  
  * **Jest** \- JavaScript unit tests (better suited for React)  
  * **PyTest** \- Python unit tests  
  * **Selenium** \- GUI acceptance tests

### **4.2: Hosting:**

* **Namecheap** – Domain name ([fitinnature.me](http://fitinnature.me)) and DNS linking  
* **AWS:**  
  * **AWS Certificate Manager** – SSL certificate  
  * **Amazon S3** – Bucket  
  * **CloudFront** – Distribution  
  * **Identity and Access Management (IAM)** – Permissions policies  
* **Database:**  
  * **MySQL** \- Database management system (RDBMS)

## 

## **Section 5: Challenges and Implementation Details**

### **5.1: Database**

We implemented the database using SQLAlchemy ORM. To implement the tables that represent all the models, we generally followed a relational structure, with some caveats for certain smaller auxiliary models. Specifically for Reviews, we implemented a polymorphic relationship so it can be connected to any of the other models, but for now, only GreenSpaces and ActivityEvents. To securely store user passwords, we used Werkzeug to hash the password and store it. For the many-to-many relationships between the main models, we created association tables.

### **5.2: Pagination**

We implemented pagination on the client side using standard React practices. We use states to track many of the variables of pagination, like the current page, total pages, etc. Pages also use URL query parameters to ensure pages stay the same even when refreshed or accessed via URL. We implemented pagination client-side instead of strictly through API calls because going through the pages will be smoother, and fetches for pages are done by individual pages. This combines the best practices of both React and server-side Flask pagination.

### **5.3: User Functionality**

Since this is a small project with a limited scope, we chose the least resource-intensive method of implementing users. We decided to use JWT tokens for logging/authentication since it was the easiest to implement (very little overhead), and security was not a major issue (all we store is a username/password combo \- no sensitive information). Session-based login was a bit overkill, and we didn’t want to stress server resources since they are limited. We tied user authentication to protect certain areas like reviews, bookmarking, and submitting user-created events.
