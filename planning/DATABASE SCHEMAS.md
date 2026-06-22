# CPC Database Schema — Final Checkpoint

---

## User

- Full name (MANDATORY, fixed)
- Display name (customisable)
- Graduation year — full description: class → graduation year
- Profile picture
- When did you join CPC
- Website Account Creation Date
- Email
- Password
- Role
- Total points
- EMAIL VERIFIED
- Account verification status: accepted / neutral / rejected
- HackerRank account (main, single source of truth — changed through profile, not login window)
- HackerRank account screenshot of profile page
- HackerRank account verified: yes / no

---

## TutorialType

Three instances will be created: Scratch, Python, HackerRank.

- Name
- Colour
- Filetypes allowed for each SubmissionRequirement (e.g. Python → .py and IMAGE, Scratch → .sb3 and IMAGE)
- Video/YT link of how to submit the SUBMISSION file
- Video/YT link of how to submit the STORAGE file

---

## Tutorial

- Name
- Description
- Thumbnail
- Platform (ENUM: cpc | hackerrank)
- TutorialType
- Levels stored as a list, ORDERED
- Tutorial posting date (auto-stored)
- Class start and end time (at end time, a dialog prompts students to save their file)
- Total available points
- Created by (reference to User)

---

## HackerrankData

- Tutorial
- Contest Link
- Leaderboard Images
- Leaderboard data AI raw file
- IsProcessed?

---

## StudentHackerrankEntry

- User
- HackerrankData
- Username (if main account exists, filled in from main; otherwise manually entered)
- Picture of the profile (same as above — snapshot at time of registration)
- Profile accepted or rejected
- Points
- Finished Time
- Points status: nothing / pending / accepted
- HackerRank snapshot (will be deleted when accepted)

---

## StudentFile

- TutorialProgress
- Attachment (Link)
- Name under which it was uploaded
- Date and time uploaded

---

## TutorialProgress

- User
- Tutorial
- Total points across all levels (checks the LevelProgresses)
- Viewed/opened at
- Last viewed level (defaults to level 1)
- Assigned by (User)
- Assigned to (User)
- Assignment type: forced | request
- Requested when
- Accepted when

---

## Level

- Name
- All types of available points
- Thumbnail
- Level Content TYPE (ENUM: image | video | url)
- ORDERED list of all SubmissionRequirements
- Created by (reference to User)

---

## SubmissionRequirement

- Richtext of what they need to submit
- Filetype they need to submit (fixed per TutorialType, stored as a list)

---

## LevelProgress

Contains all LevelAttempts for a given Level + User pair.

- Level
- User
- Final StatusType — the one with the highest points among all attempts
- ACTIVE LevelAttempt — after submitting, this matures through phases: active → pending → accepted / rejected

---

## LevelAttempt

All the LevelSubmissions bundled together when the student hits submit.

- Status: Active [0 points] / Pending [+5 points] / Accepted [+5 points on top of pending] / Rejected [-3 points on top of pending]
- Points — based on the chart for the Tutorial
- Created at (for sorting)

---

## LevelAttemptStateChange

Changelog for every state transition on a LevelAttempt.

- LevelAttempt
- Actor (User who caused the change)
- Student change or mentor change
- New state
- Changed when

*Note: state alone can determine who made the change in most cases, but actor is stored explicitly for correctness when ownership is swapped mid-review.*

---

## LevelSubmission

- SubmissionRequirement
- Attachment (mostly screenshots, but full code accepted)
- Confirmed or not (student must confirm all submissions before hitting send — slider)
- Created at (for sorting)
- LevelAttempt

---

## LevelAttempt StatusType

- Name
- Points
- Colour

---

## Hovering Thoughts — To Be Addressed Later

- Jump ahead option: letting students do e.g. Level 5 directly without going 1→2→3→4→5
- Skills required field on Levels, shown on a breakdown screen so students can self-assess whether to jump ahead
- Mentor/supervisor term endings: making accounts inactive when bhaiyyas graduate or leave
- Ownership swap trail: keeping a record whenever a TutorialProgress changes hands between mentors
- Reverting within an active LevelAttempt: tracking every file add/delete inside the active state — flagged as possibly not as expensive as originally assumed, to be revisited
