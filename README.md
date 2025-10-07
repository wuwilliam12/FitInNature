# CS373 Fall 2025 55085_05


### Canvas / Slack group number
- 55085_05


### Names, EID, and GitLab-ID of the team members
- Meghana Chinta
    - EID:       mc76389
    - GitLab ID: maggy.chinta
- Aarish Rajwani
    - EID:       akr2896
    - GitLab ID: aarishrajwani
- Noga Rosenberg
    - EID:       nr25997
    - GitLab ID: noga.rosenberg007
- Asrith Sreeram
    - EID:       as229844
    - GitLab ID: AsrithSreeram
- William R. Wu
    - EID:       wrw827
    - GitLab ID: wuwil1216


### Phase 1: Project Leader
Name: Noga Rosenberg<br>
Responsibilities: 
- Creating and tracking issues
- Scheduling meetings
- Creating and sharing documents


### Phase 2: Project Leader
Name: ...<br>
Responsibilities: 
- ...
- ...
- ...


### Phase 1: Estimated/Actual Times 
- Meghana Chinta
    - Estimated completion time: 15 hours
    - Actual completion time: 12 hours
- Aarish Rajwani
    - Estimated completion time: 15 hours
    - Actual completion time: 10 hours
- Noga Rosenberg
    - Estimated completion time: 17 hours
    - Actual completion time: 14 hours
- Asrith Sreeram
    - Estimated completion time: 15 hours
    - Actual completion time: 15 hours
- William R. Wu
    - Estimated completion time: 20 hours
    - Actual completion time: 15 hours
- User Stories
    - Estimated completion time: 2 hours
    - Actual completion time: 4 hours


### Phase 2: Estimated/Actual Times 
- Meghana Chinta
    - Estimated completion time: ... hours
    - Actual completion time: ... hours
- Aarish Rajwani
    - Estimated completion time: ... hours
    - Actual completion time: ... hours
- Noga Rosenberg
    - Estimated completion time: ... hours
    - Actual completion time: ... hours
- Asrith Sreeram
    - Estimated completion time: ... hours
    - Actual completion time: ... hours
- William R. Wu
    - Estimated completion time: ... hours
    - Actual completion time: ... hours
- User Stories
    - Estimated completion time: ... hours
    - Actual completion time: ... hours

### Git Info
- GitLab URL: https://gitlab.com/noga.rosenberg007/cs373-fall-2025-55085_05 
- Git SHA: 4174b2df6904c9de131542b7a93a8df05d119166
- GitLab Pipelines: https://gitlab.com/noga.rosenberg007/cs373-fall-2025-55085_05/-/pipelines/2075087270


### Other
- Website link: https://www.fitinnature.me/
- Postman Documentation: https://documenter.getpostman.com/view/33996537/2sB3QFSDDc
- Comments: The commits shown on the About page for each team member are inaccurate right now since some of our team members were committing from different emails/names. We were able to standardize this moving forward so it should track accurately from now on. 





# Project Proposal


### Name of the project (alphanumeric, no spaces, max 32 chars; this will also be your URL)
- FitInNature


### The proposed project
- FitInNature is a website created to help low-income individuals looking for cost-effective, healthy means of reconnecting with nature and their local communities by finding the nearest green spaces to them with the best activities and groups to take part in. 


### URLs of at least three data sources that you will programmatically scrape
- https://www.eventbrite.com/
- https://www.alltrails.com/
- https://ridb.recreation.gov/docs#/
- https://serpapi.com/google-events-api


### At least three models
1. Communities/Organizations
2. Green Spaces (parks, trails)
3. Programs/Events 


### An estimate of the number of instances of each model
1. About 50 instances
2. About 250 instances
3. About 400 instances


### Describe five of those attributes for each model that will be on the cards and that you can filter or sort by
#### Communities/Organizations
- Name
- Type (nonprofit, social, etc)
- Membership (open/closed)
- Upcoming involvements (are there? yes/no)
- Contact information (is there? yes/no)
#### Green Spaces
- Name
- City/Address
- Operator
- County
- Coordinates
#### Programs/Events
- Name
- Date
- Location/Address
- Type (music, sports, etc.)
- Cost


### Describe how instances of each model connect to instances of at least two other models
#### Communities/Organizations
- Green Spaces: Communities/Organizations that frequent specific Green Spaces
- Programs/Events: Communities/Organizations that are holding those specific Programs/Events
#### Green Spaces
- Communities/Organizations: Green Spaces that are frequented by specific Communities/Organizations
- Programs/Events: Green Spaces where specific Programs/Events take place.
#### Programs/Events
- Communities/Organizations: Programs/Events held by specific Communities/Organizations
- Green Spaces: Programs/Events that take place in specific Green Spaces


### Describe at least two types of media for each model
- Model 1: text, videos, and website link
- Model 2: text, images, and maps
- Model 3: text, images, and website link


### Describe three questions that your site will answer
- What green spaces are in your area?
- What events/programs do your local green spaces provide?
- What communities/organizations provide events/programs for your local green spaces?