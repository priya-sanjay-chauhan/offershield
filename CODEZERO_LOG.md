# CodeZero Usage Log

## Activity 1 – Understanding the application structure

- **What I asked:** Review my server folder structure (config, models, services, controllers, routes, middleware) and explain where the risk-scoring logic should live.
- **What CodeZero did:** Read the project files (I approved each read-only command) and explained each layer's responsibility. It confirmed scoring belongs in a service layer.
- **What I verified myself:** It suggested a `catchAsync` wrapper for errors. I did not add it, because Express 5 automatically forwards errors from async route handlers to the error middleware. When it kept exploring empty files, I redirected it to answer from the structure it had already listed.
- **Outcome:** Kept the risk engine as a pure function in `services/`, which makes it easy to unit test.
- **Screenshot:** screenshots/codezero-1-structure.png
