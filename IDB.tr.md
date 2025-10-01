# Project \#2: IDB1: Technical Report

## Section 1: General Info and Purpose/Motivation

### 1.1: General

GitLab Link: [https://gitlab.com/noga.rosenberg007/cs373-fall-2025-55085\_05](https://gitlab.com/noga.rosenberg007/cs373-fall-2025-55085_05)  
Postman/API Doc Link: [https://www.postman.com/security-architect-16135226/idb1-public-workspace/collection/ectsfiu/idb1-fit-in-nature](https://www.postman.com/security-architect-16135226/idb1-public-workspace/collection/ectsfiu/idb1-fit-in-nature)

### 1.2: Architecture

The website code is structured using basic React organization and is found in the fit-in-nature folder. The src file contains the JSX and CSS files of the webpages. The website uses the Bootstrap framework for CSS. Webpages are then organized into folders following how they are ordered on the website. Images and resources are stored in the public folder. Other utility/build files, such as the Makefile or gitignore, are found in the parent folder.

Our webpages are structured using a similar organizational scheme to IMDb, where there are models and instances, with three model pages that have links to specific instance pages. Furthermore, there is a Splash/landing page and an about page. Webpages that share similar code needs are built using components (also utilize props for needed variation). The navigation bar allows for quick access to any of the webpages on the website.

### 1.3: Purpose and motivation

We place a major focus on promoting civic engagement and also helping an underserved community.

FitInNature is a website created to help low-income individuals looking for cost-effective, healthy means of reconnecting with nature and their local communities by finding the nearest green spaces to them with the best activities and groups to take part in.

## Section 2: User Stories

### 2.1: User Story 1

- **Story:** “As a low-income member in my community, I want to find parks in my city. I would like to find some information about the park. If possible, I also want to find out information about if they have a lake or not. I love to go fishing, and finding an organization that fishes together at a certain lake or location would be incredible\!”  
- **Implementation:** There are many attributes listed for green spaces, such as their name, location, and coordinates. There are website links to parks where they will go more in-depth about the services offered. Organizations instances also have a type attribute where something like a fishing organization might be categorized under. As of these moment, there are no fishing type organization instances, but that will likely change as we collect a large number of instances in later phases. 

### 2.2: User Story 2

- **Story:** “As a low-income student, many organizations at my school cost money to join. Therefore, I need to find cost-effective ways to socialize and meet new friends. Using FitInNature, I want to view upcoming events hosted by local organizations that are either free or cheap, so that I can join and build connections within my community. I want to be able to contact any admins for possible accommodations.”  
- **Implementation:** Events nearby are listed in the events model page, and there is a price attribute on the instance pages to quickly check cost. There is also a contact attribute for any concerns or questions event goers may want to inquire about.

### 2.3: User Story 3

- **Story:** “I am a parent looking for family-friendly spaces where my children can play. I want to check the eligibility and if there is a playground or not. I want to find a safe and interactive place for my kids.”  
- **Implementation:** There are website links to green spaces where people can check out more details about the space, such as the amenities it provides. Green space instances also have a type attribute where something like a family-friendly or playground might be categorized under. As of these moment, there are no family-friendly or playground type instances, but that will likely change as we collect a large number of instances in later phases.

### 2.4: User Story 4

- **Story:** “As a new community member, I want to browse organizations in my neighborhood. I would also like to check if the organizations have open membership and contact information. I hope that I can easily join groups that fit my interests and start participating in local initiatives.”  
- **Implementation:** Each community/organization instance has a membership attribute (which indicates whether membership is open/closed) and a contact information attribute (which links to the community/organization’s external page). Additionally, the type attribute allows someone to look for communities/organizations based on their interests, and the connection to a green spaces instance lets users see locations of the community/organization’s upcoming events in order to find one close by.

### 2.5: User Story 5

- **Story:** “As a parent on a tight budget, I want to find family-friendly events happening in parks near me. I hope that I can plan fun, healthy outings for my children. I would like a platform that can help me find affordable resources and opportunities that are already available in my community and that are within my budget.”  
- **Implementation:** Utilized cost attribute (gives a quick summary of expected costs of attending events), and added an embedded map to make it easier to check distance. If they want to check transportation, they can click to enlarge the map and use Google Maps’ services. 

## Section 3: Models and Instances

### 3.1: Model 1 and Instances: Communities/Organizations

**Estimated number of instances:** About 50 instances  
**Attributes:**

- Name  
- Type (nonprofit, social, etc.)  
- Membership (open/closed)  
- Upcoming involvements (yes/no)  
- Contact information

**Attribute Connection:**

- Green Spaces: Communities/Organizations that frequent specific Green Spaces  
- Programs/Events: Communities/Organizations that are holding those specific Programs/Events

**Media:** text, videos, and website link

### 3.2: Model 2 and Instances: Green Spaces

**Estimated number of instances:** About 250 instances  
**Attributes:**

- Name  
- City/Address  
- Operator  
- County  
- Coordinates

**Attribute Connection:**

- Communities/Organizations: Green Spaces that are frequented by specific Communities/Organizations  
- Programs/Events: Green Spaces where specific Programs/Events take place.

**Media:**  text, images, and maps

### 3.3: Model 3 and Instances: Programs/Events

**Estimated number of instances:** About 400 instances  
**Attributes:**

- Name  
- Date  
- Location/Address  
- Type (music, sports, etc.)  
- Cost

**Attribute Connection:**

- Communities/Organizations: Programs/Events held by specific Communities/Organizations  
- Green Spaces: Programs/Events that take place in specific Green Spaces

**Media:** text, images, and a website link

## Section 4: Toolchains and Hosting

### 4.1: Toolchain:

- **GitLab** – Source control, collaboration, and CI/CD pipelines  
- **React** – Frontend framework for building interactive UI  
- **REST APIs** – Data integration from external sources (Geoapify, Eventbrite, etc.)  
- **Bootstrap** – Styling and responsive layout for a clean design

### 4.2: Hosting:

- **Namecheap** – Domain name ([fitinnature.me](http://fitinnature.me)) and DNS linking  
- **AWS:**  
  - **AWS Certificate Manager** – SSL certificate  
  - **Amazon S3** – Bucket  
  - **CloudFront** – Distribution  
  - **Identity and Access Management (IAM)** – Permissions policies

## Section 5: Challenges 

### **5.1: GitLab Issues with Commit Attribution**

While developing commit tracking, we discovered inaccurate counts per contributor due to commits being linked to alternate profiles when made on networks like UT Austin Wi-Fi. To resolve this, we implemented a matching function that cross-checked multiple fields (name, email, and username) and standardized each team member’s Git configuration. These steps ensured correct attribution and restored accurate commit and issue counts. While the commit count on the About page is inaccurate right now, it will be accurate moving forward as we all set up our git config environments correctly. 

### **5.2: API Implementation From Specific Links**

Our API calls for green spaces were originally only happening inside the Green Spaces model page. This meant the instance pages had no data when accessed directly (for example, from a link on the Communities page). To fix this, we moved the API call into App.js and exposed the results through a React context. Now the data is fetched once when the website loads and is available to both the model page and individual instance pages, which allows them to render correctly regardless of where it was accessed from

### **5.3: React App Setup**

While setting up our React app, we initially ran into errors with useRef and component rendering that caused our website to break upon its start. We fixed this by updating the libraries we used and our package.json file. This also highlighted the need to carefully structure our app so it would not rely on fragile references. We reorganized the app with react-router-dom, creating a clear folder structure for models (e.g., Communities, Green Spaces, Events) and their instance pages. We also introduced shared components like Navigation and Footer to maintain consistency across routes. By moving away from hardcoded static content and preparing pages to dynamically handle data, we ensured the app is future-proof and can scale when we expand to having more instances and API integrations.  
