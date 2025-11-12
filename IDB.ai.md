\# AI Report

\#\# Summary of AI Interactions:  
\#\#\# Tools used:  
\* ChatGPT

\#\#\# Debugging help:  
\*Error explanation,   
\* Git help,   
\* Bug location,   
\* Runtime issues, 
\* unit tests,  
\* backend setup commands

\#\#\# Conceptual clarification   
\* Helped explain syntax  
\* Website hosting,   
\* API usage  
\* CS concepts,   
\* APIs,   
\* Database operations

\#\#\# Code improvement   
\* Style  
\* Efficiency  
\* Readability  
\* Follow modern conventions

\#\#\# Alternative approaches   
\* Front-end   
\* Key storage

\#\#\# Other   
\* Insert items at correct tabs/spacing (lots of layers make some changes hard to keep track of)

\#\# Reflection on Use:  
\#\#\# What specific improvements to your code or understanding came from this AI interaction?  
Using AI was especially helpful in explaining all of the different technologies and how they connect and interact with each other. There is so much syntax and different things to consider that AI can easily point and label. Specifically, API calls and the error codes/results from them can result from a variety of issues, which AI can debug much more easily than doing it manually.

\#\#\# How did you decide what to keep or ignore from the AI’s suggestions?  
We decided what to keep or ignore from the AI’s suggestions based on whether or not they fit the current needs/vision. For example, it offered a session-based approach for login when that is too taxing on the limited resources we have.

\#\#\# Did the AI ever produce an incorrect or misleading suggestion? How did you detect that?  
Yes, and we detected it by double-checking, asking it to repeat certain answers to see if anything changes, asking it to explain the logic and point out specific contradictions, and by doing more in-depth research ourselves. 

\#\# Evidence of Independent Work  
\#\#\# Paste a before-and-after snippet (3–5 lines max) showing where you changed your own code in response to AI guidance.  
Before:  
\`\`\`  
new\_review \= EventReview(  
        user\_id\=user\_id,  
        event\_id\=event\_id,  
        rating\=rating,  
        comment\=comment  
    )

\`\`\`

After:  
\`\`\`  
new\_review \= Review(  
        user\_id\=user\_id,  
        target\_id\=target\_id,  
        target\_type\=target\_type,  
        rating\=rating,

\`\`\`

\#\#\# In 2–3 sentences, explain what you learned by making this change.  
By making this change, we learned more about how the database tables work and how to make code that is simpler, more readable, scalable, and less prone to errors. For our specific case, these benefits in flexibility are a lot more important than having a specific implementation for these different reviews. Reviews will behave more predictably and be faster to implement with less chance of bugs due to less code. ChatGPT also suggested polymorphic inheritance, but the extra setup was not worth it for the additional flexibility since our implementation of Reviews doesn’t require extra unique fields, for example.

\#\# Integrity Statement  
"I confirm that the AI was used only as a helper (explainer, debugger, reviewer) and not as a code generator. All code submitted is my own work."