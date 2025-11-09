# Timetable

- Create a mini collection of timespans, as they will be encountered, within the given time range.
	- We'll have to account for daily, weekly, monthly and yearly timespans and duplicate them as required.
- Sort the **activities** by priority from **highest** to **lowest**.
- Ensure that the total of `minTime` for all the activities is atmost the total time we have.
  - Do this by removing the lowest prioritized / rightmost **activity** until we are within the allocation.
- Calculate the "real minutes" (rounded down) that each **activity** may take.
	- If we still have extra time, progressively assign more time to the highest prioritized **activity**, till it reaches its `maxTime` (at which point we move onto the next **activity** with the highest priority). ^27614a
		- If we still have extra time, let the user know or ignore it (?)[^1].
	<!--- If we're using too much time, progressively reduce the time from the lowest prioritized **activity**, till it reaches its `minTime`  (at which point we move onto the next **activity** with the minimum priority).
		- If we still are using too much time, progressively remove the lowest prioritized **activity** till we are within the time allocation.
			- Once within the time allocation, [[#^27614a|do this]]. -->
- Use the `preferredTimeOfDay`, `frequency`, and `preferredDays` to determine what time periods and days to allocate to an **activity** where possible.
- How do we go about splitting **activities** when suitable?[^3]
- Return an object containing:
	- the generated timetable, indexed by each **activity** with a value of an array of strings representing the allocated **timespans**. E.g. `{ Reading: ["11:10 AM - 11:25 AM", "11:45 AM - 11:52 AM"], ... }`
	- an array containing all **activities** that couldn't be allocated **timespans**, and optionally the reasons why (?)[^2].

[^1]: I'm not too sure whether ignoring it is the best call.

[^2]: Not too necessary, but nice to have.

[^3]: Seems like a lot of complexity so this may not be implemented just yet
