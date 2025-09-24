### Canvas / Slack group number (be very sure about this)
- 55085_05


### Names of the team members
- Meghana Chinta
- Aarish Rajwani
- Noga Rosenberg
- Asrith Sreeram
- William R. Wu


### Name of the project (alphanumeric, no spaces, max 32 chars; this will also be your URL)
- FitInNature


### The proposed project
- FitInNature is a website created to help low-income individuals looking for cost-effective, healthy means of reconnecting with nature and their local communities by finding the nearest green spaces to them with the best activities and groups to take part in. 


### URLs of at least three data sources that you will programmatically scrape (at least one must be a RESTful API) (be very sure about this)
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


## Communities/Organizations
- Name
- Type (nonprofit, social, etc)
- Membership (open/closed)
- Upcoming involvements (are there? yes/no)
- Contact information (is there? yes/no)


## Green Spaces
- Name
- City/Address
- Type (park, trails)
- Proximity
- Size (acreage)


## Programs/Events
- Name
- Date
- Location/Address
- Type (music, sports, etc.)
- Cost


### Describe how instances of each model connect to instances of at least two other models


## Communities/Organizations
- Green Spaces: Communities/Organizations that frequent specific Green Spaces
- Programs/Events: Communities/Organizations that are holding those specific Programs/Events


## Green Spaces
- Communities/Organizations: Green Spaces that are frequented by specific Communities/Organizations
- Programs/Events: Green Spaces where specific Programs/Events take place.


## Programs/Events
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