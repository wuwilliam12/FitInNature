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
Name: William Wu<br>
Responsibilities:
- Creating and sharing documents
- Organizing and tracking tasks
- Familiar with fullstack (ensure seamless connections)


### Phase 3: Project Leader
Name: Aarish Rajwani<br>
Responsibilities:
- Ensuring timely completion of tasks
- Ensuring all team members are on track
- Coordinating communication between team members

### Phase 4: Project Leader
Name: Asrith Sreeram<br>
Responsibilities:
- Tracking tasks and user stories
- Spearheading presentation and demonstration tasks
- Coordinating communication/scheduling times between team members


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
    - Estimated completion time: 25 hours
    - Actual completion time: 40 hours
- Aarish Rajwani
    - Estimated completion time: 30 hours
    - Actual completion time: 40 hours
- Noga Rosenberg
    - Estimated completion time: 30 hours
    - Actual completion time: 50 hours
- Asrith Sreeram
    - Estimated completion time: 20 hours
    - Actual completion time: 40 hours
- William R. Wu
    - Estimated completion time: 25 hours
    - Actual completion time: 45 hours
- User Stories
    - Estimated completion time: 15 hours
    - Actual completion time: 30 hours


### Phase 3: Estimated/Actual Times
- Meghana Chinta
    - Estimated completion time: 10 hours
    - Actual completion time: 8 hours
- Aarish Rajwani
    - Estimated completion time: 10 hours
    - Actual completion time: 12 hours
- Noga Rosenberg
    - Estimated completion time: 40 hours
    - Actual completion time: 30 hours
- Asrith Sreeram
    - Estimated completion time: 10 hours
    - Actual completion time: 10 hours
- William R. Wu
    - Estimated completion time: 30 hours
    - Actual completion time: 30 hours
- User Stories
    - Estimated completion time: 2 hours
    - Actual completion time: 3 hours


### Phase 4: Estimated/Actual Times
- Meghana Chinta
    - Estimated completion time: 8 hours
    - Actual completion time: 8 hours
- Aarish Rajwani
    - Estimated completion time: 7 hours
    - Actual completion time: 7 hours
- Noga Rosenberg
    - Estimated completion time: 15 hours
    - Actual completion time: 14 hours
- Asrith Sreeram
    - Estimated completion time: 10 hours
    - Actual completion time: 9 hours
- William R. Wu
    - Estimated completion time: 12 hours
    - Actual completion time: 10 hours
- User Stories
    - Estimated completion time: 2 hours
    - Actual completion time: 3 hours



### Git Info
- GitLab URL: https://gitlab.com/noga.rosenberg007/cs373-fall-2025-55085_05
- Git SHA: 3dc51917f03df99587300bb19a5bf9fbd920c219
- GitLab Pipelines: https://gitlab.com/noga.rosenberg007/cs373-fall-2025-55085_05/-/commit/c25e2f457bad1f86311b7f6aaa6275a4ef36e4ec


### Other
- Website link: https://www.fitinnature.me/
- Backend API: https://cs373-backend.fitinnature.me/api/ 
- Postman Documentation: https://documenter.getpostman.com/view/9118343/2sB3WvLcwb
- Comments: The commits shown on the About page for each team member are a little bit inaccurate right now since some of our team members were committing from different emails/names. We standardized this during Phase 1 so it should track accurately now. 





# Project Proposal



### Name of the project

- FitInNature


### The proposed project

- FitInNature is a website created to spread awareness and promote accessibility between all that National Parks have to offer to resource-limited individuals, ranging from low-income to historically marginalized to nature-restricted. FitInNature makes finding a variety of green spaces, environmental preserves, and historical monuments all across the US, along with the visitor resources and events/activities each has to offer.


### URLs of data sources that we programmatically scrape

- Models: [https://www.nps.gov/subjects/developer/api-documentation.htm\#/](https://www.nps.gov/subjects/developer/api-documentation.htm#/)   
- Weather: [https://api.weather.gov/](https://api.weather.gov/)  
- Nearest transit options (stops, etc): [https://www.transit.land/documentation/rest-api](https://www.transit.land/documentation/rest-api)
- Zip code to coordinates: [https://api.zippopotam.us/](https://api.zippopotam.us/)


### Three models

1. Visitor Centers  
2. Green Spaces (parks, trails, …)  
3. Activities/Events


### Estimate of the number of instances of each model

1. About 200 instances  
2. About 400 instances  
3. About 1000 instances



### Attributes for each model that are on the cards and can filter or sort by

#### Visitor Centers

- Name  
- State  
- Proximity  
- Amenities  
- Available contacts  
- Today’s hours

#### Green Spaces

- Name  
- State  
- Proximity  
- Designation  
- Cost  
- Today’s hours

#### Activities/Events

- Name  
- State  
- Proximity  
- Time  
- Date  
- Type  
- Cost



### How instances of each model connect to instances of at least two other models

#### Visitor Centers

- Green Spaces: Visitor Centers associated with those specific Green Spaces  
- Activities/Events: Visitor Centers associated with the Green Spaces where those specific Activities/Events are being held

#### Green Spaces

- Visitor Centers: Green Spaces that are associated with those specific Visitor Centers  
- Activities/Events: Green Spaces where specific Activities/Events take place.

#### Activities/Events

- Visitor Centers: Activities/Events held  in specific Green Spaces that are associated with those specific Visitor Centers  
- Green Spaces: Activities/Events that take place in specific Green Spaces



### Types of media for each model

- Model 1: text, map, images, and website link  
- Model 2: text, map, images, and website link  
- Model 3: text, map, images, and website link

### Questions that your site will answer

- What green spaces run by the National Parks Service are in your area?  
- What activities/events do green spaces under the National Parks Service provide?  
- What visitor centers can be accessed to gain more information on activities/events in certain green spaces?