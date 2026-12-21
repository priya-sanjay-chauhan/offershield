# CodeZero Usage Log

## Activity 1 – Understanding the application structure

- **What I asked:** Review my server folder structure (config, models, services, controllers, routes, middleware) and explain where the risk-scoring logic should live.
- **What CodeZero did:** Read the project files (I approved each read-only command) and explained each layer's responsibility. It confirmed scoring belongs in a service layer.
- **What I verified myself:** It suggested a `catchAsync` wrapper for errors. I did not add it, because Express 5 automatically forwards errors from async route handlers to the error middleware. When it kept exploring empty files, I redirected it to answer from the structure it had already listed.
- **Outcome:** Kept the risk engine as a pure function in `services/`, which makes it easy to unit test.
- **Screenshot:** screenshots/codezero-1-structure.png


## Activity 2 – Reviewing API validation and error handling
- **What I asked:** Review checkController.js and errorHandler.js. What happens if the request body is missing, the email is invalid, or stipend is not a number? Are the HTTP status codes correct?
- **What CodeZero said:** All three cases raise a Mongoose `ValidationError`, which the central `errorHandler` converts into a **400 Bad Request** with a JSON list of messages, so no 500 errors are returned for bad input.
- **What I verified myself:** I tested with curl. Sending `{"companyName":"","senderEmail":"bad","offerText":"short"}` returned 400 "Validation failed" with all 3 messages. I also corrected one detail in its answer: it said `stipend` is a required field, but in `Check.js` stipend is optional with `default: 0`. Only companyName, senderEmail and offerText are required.
- **Outcome:** Confirmed the validation flow works as designed; no code changes needed.
- **Screenshot:** screenshots/codezero-2-review.png