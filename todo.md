## Navbar todos
- slidng drawers in desktop actions
- Add GSap OnLoad animation

## Overall
- make routes
- code every route pages
- connect to mongoDB
- get the DB Structure right
- Add gsap animations to all elements

## Dashboard page.
path: `app/Dashboard/page.tsx`
- add arrow up icon as money profit marker in todays sale section. profit if sale is good than before or any other metric.
- make a customer faviorate food ranking barGraph page and link it to bar graph in dashboard page.

## Backend
- createPurchaseService (bulk-create-purchase.ts): it only handles INR price amounts as it convert decimal ruppee to paisa for calculations then convert back for storing it One more important detail: Your current service checks unitCostPaise and totalCostPaise for safe integer limits, which is good. But totalAmountPaise should also be checked for overflow during accumulation, not only after the entire sum has been calculated.