# Backend responsibilities — instructor's updated assignment

| Member | Branch | Tasks |
| --- | --- | --- |
| Mohamed Anwar | dev/mohamed-anwar | Shared setup, register, login, update profile, authentication middleware, frontend-only CORS without cookies |
| Abd Hafez Khaled | dev/abd-hafez-khaled | Enquiry model, create enquiry, owner enquiries, admin enquiries, update enquiry status, enquiry rate limiting |
| Mohamed Ahmed | dev/mohamed-ahmed | Dashboard statistics, all users, single user, update user status, my listings, user management routes |
| Ali Mokhtar | dev/ali-mokhtar | Favorite model, add/remove/get favorites, compare, recently viewed, saved routes, favorite rate limiting |
| Ahmed Said | dev/ahmed-said | Property listing/detail and pagination for get all |
| Omar Said | dev/omar-said | Property mutation ownership: only the owner may edit/delete their properties |

Ahmed and Omar's latest requirements supplement their existing property work. Coordinate shared models and authorization before changing contracts. Each member implements and understands their own assigned work.

## Workflow
Fetch origin, switch to your assigned branch, merge origin/main, run npm ci and npm run setup. Configure your private Atlas URI, then run npm test and npm run dev. Open a pull request for review; do not force-push or commit secrets. A 501 route is unfinished, not a successful implementation.
