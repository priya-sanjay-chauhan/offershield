# CodeZero Usage Log

## Activity 1 – Understanding the application structure

- **What I asked:** Review my server folder structure (config, models, services, controllers, routes, middleware) and explain where the risk-scoring logic should live.
- **What CodeZero did:** Read the project files (I approved each read-only command) and explained each layer's responsibility. It confirmed scoring belongs in a service layer.
- **What I verified myself:** It suggested a `catchAsync` wrapper for errors. I did not add it, because Express 5 automatically forwards errors from async route handlers to the error middleware. When it kept exploring empty files, I redirected it to answer from the structure it had already listed.
- **Outcome:** Kept the risk engine as a pure function in `services/`, which makes it easy to unit test.
- **Screenshot:**

  ![CodeZero screenshot](screenshots/codezero-1-structure.png)


## Activity 2 – Reviewing API validation and error handling
- **What I asked:** Review checkController.js and errorHandler.js. What happens if the request body is missing, the email is invalid, or stipend is not a number? Are the HTTP status codes correct?
- **What CodeZero said:** All three cases raise a Mongoose `ValidationError`, which the central `errorHandler` converts into a **400 Bad Request** with a JSON list of messages, so no 500 errors are returned for bad input.
- **What I verified myself:** I tested with curl. Sending `{"companyName":"","senderEmail":"bad","offerText":"short"}` returned 400 "Validation failed" with all 3 messages. I also corrected one detail in its answer: it said `stipend` is a required field, but in `Check.js` stipend is optional with `default: 0`. Only companyName, senderEmail and offerText are required.
- **Outcome:** Confirmed the validation flow works as designed; no code changes needed.
- **Screenshot:**

  ![CodeZero screenshot](screenshots/codezero-2-review.png)



## Activity 3 – Building the DNS mail-server check
- **What I asked:** Create server/src/services/dnsCheck.js using Node's dns.promises.resolveMx, returning true if MX records exist, false for ENOTFOUND/ENODATA, and null for other errors or a timeout. Do not modify any other file.
- **What CodeZero did:** Read riskEngine.js to match the code style (CommonJS), then created dnsCheck.js after I approved the file write.
- **What I verified myself:** Reviewed the generated code and found two issues: (1) it returned `true` whenever resolveMx succeeded, without checking the MX list was non-empty; (2) the timeout timer was never cleared. CodeZero then proposed a larger rewrite using AbortController signals; I rejected it as over-complex and replaced the file with a simpler version that returns `records.length > 0` and calls `.unref()` on the timer. I also confirmed it returns `null` (not `false`) on network errors, so a DNS outage never penalises a genuine sender.
- **Outcome:** Integrated into checkController using Promise.all so the database and DNS lookups run in parallel. Added 5 unit tests for the sender checks (14 tests total, all passing).
- **Screenshot:**

  ![CodeZero screenshot](screenshots/codezero-3-dnscheck.png)





## Activity 4 – Reviewing the README and repository setup
- **What I asked:** Check whether the README setup and run instructions are complete for someone cloning the repo for the first time, without editing files.
- **What CodeZero did:** Compared the README against package.json scripts, both `.env.example` files, the config and the test files, and checked which files are tracked by git.
- **What I verified myself:** CodeZero tried to run `cat server/.env` and `cat client/.env`. The server `.env` contains my MongoDB password, and reading it would send the secret to the AI provider, so I blocked the command and told it to use `.env.example` instead. I confirmed myself that `.env` is listed in `.gitignore` and is not tracked by git, and that the README's run commands match the `dev`, `start` and `test` scripts.
- **Outcome:** README instructions confirmed; no secrets were exposed to the AI tool or committed to the repository.
- **Screenshot:**

  ![CodeZero screenshot](screenshots/codezero-4-readme.png)