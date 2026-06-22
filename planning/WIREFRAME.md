CPC Website — Wireframe Summary

Three roles: Student, Mentor, Supervisor.

Landing page shows a tutorial carousel (thumbnail, description, level navigation dots), a "Top Clubbers of the Week" podium, and a "Go to Club Leaderboard" button. Unlogged users see Login/Signup. Logged-in users see "My Account." Mentor landing has a "New Tutorial" dropdown (Regular or HackerRank). Supervisor landing has a "Verify New Accounts" alert icon.
Auth: Login is a modal (email + password). Signup is two steps — Step 1: full name (permanent), class, email, password. Step 2: profile picture upload, display name (customisable). All signups require supervisor verification before activation.

Tutorial page (Student): YouTube embed on the left, comment thread in the middle, file submission panel on the right. Level navigation at the bottom — color coded: green (approved), yellow (pending), red (rejected), dark (not attempted). A "Solve Tutorial" button exists but behavior is undefined. Points available shown per level. "Go to Leaderboard" button.
Tutorial page (Mentor): Same layout but with three tabs: Solve Tutorial, Edit Tutorial, Review Submissions. Comments section is greyed out. Leaderboard and points are greyed out. For HackerRank tutorials, there is an additional "Upload HackerRank Points" tab.
Tutorial page (Supervisor): Same as Mentor but with an additional "Review Mentor Submissions" tab.

Edit Tutorial (Mentor): Edits level title, YouTube embed, submission requirements. Each level has a submission slot with title, description, filetype, optional reference video, and a "mark scheme / teacher reference" field. Mentor can add new levels via a + button.
New Tutorial modal: Name, description, thumbnail. HackerRank contest additionally has a Contest Link field.

Review Submissions (Mentor): Left panel is a searchable table — students, their tutorial rank, progress dots, score. Clicking a student row shows their submissions on the right. Clicking a tutorial shows that tutorial. Level nav at the bottom. Unread message indicator lights up on levels with new activity. "Review Submission" button opens a dialog.
Review Submission dialog: Shows the submitted file (video playable, image viewable, code in editor, unsupported files downloadable), a chat window, a reference video embed, and checking instructions (rich text with images). Submit button to approve/reject.
Review Mentor Submissions (Supervisor): Identical to mentor review but for reviewing mentor submissions. No leaderboard.

Leaderboard page: Two sections — Club Leaderboard (podium visual with height reflecting point gap, + full table) and Tutorial Leaderboards (tabbed by tutorial name). Full table columns: Club Rank, Name, tutorial progress dots per tutorial, Total Score. Trophy icons for top 3. Progress dots are clickable — students see nothing, mentors/supervisors are taken to that student's Review Submissions page at that exact level. "Your Rank" shown somewhere on the page.

About/Profile page: Profile picture, full name, display name, current class, bio, email, change password. Club Rank shown. "Go to Leaderboard." Tutorials Done table — tutorial name, rank, progress dots. Clicking a tutorial jumps to it; mentor clicking jumps to Review Submissions for that student.

HackerRank Contest flow: Landing shows "Go to Contest" button. Clicking opens a gate modal — student must paste HackerRank username and a screenshot of their profile. Verified later by teachers. After submission, contest link and tutorial become accessible.
Verify New Accounts (Supervisor): Table of pending signups — name, class, email, display name, profile picture, account type toggle (Student / Mentor / Vice President / President). Accept (green) / Reject (red) buttons per row. Confirm/Cancel dialog before saving changes.