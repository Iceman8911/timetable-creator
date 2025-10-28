# Terms

## Timespan
- This is a period of time from a start to an end, e.g. "11:00 to 13:00"
- Multiple can be assigned to a particular day.
	- There can be overlap, but it will be ignored.

## Activity
- This is any thing the user wants to do, e.g biking, reading, gaming, etc.
	- Multiple can be added by the user.
- After a calculation, all the added activities will be dynamically allocated to the given [[#Timespan]]s.
	- The calculations work on a daily / weekly / monthly basis depending on the amount of days (decided by the aforementioned *timespans*).

## Constraint
- Any rule that limits / prioritizes / affects how an [[#Activity]] is 
	- They can be assigned to these *activities* like:
		- "Biking" should take *at least* **4 hours a week**.
		- "Gaming" should take **15% of the time in a week**.
		- "Reading" should take *at least* **45 minutes a day**.
		- "Tending to the plants" should take *at most* **15 minutes a day**.
		- "Stretching" should occur **as early as possible**.
		- "Scuba Diving" should occur on **Monday**.
		- Multiple of these can be attached to the same activity unless they conflict with each other. In that case, the smallest one is prioritized and / or it just outright fails.
