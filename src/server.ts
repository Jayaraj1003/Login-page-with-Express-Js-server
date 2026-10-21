import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { GlobalConstant } from './app/Constant/constant';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

/** Parse JSON request bodies for API endpoints. */
app.use(express.json());

/**
 * Login API - validates credentials against the user store and returns the
 * matching user (with role) so the app can enforce role-based access.
 *
 * This endpoint is used in production SSR mode. During development (`ng serve`)
 * the Angular dev server does not execute this Express middleware, so `/api`
 * requests are proxied to the standalone API server (server/api-server.mjs)
 * via src/proxy.conf.json.
 */
app.post('/api/login', (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required.' });
    return;
  }

  const user = GlobalConstant.userList.find(
    (candidate) =>
      candidate.email.toLowerCase() === String(email).toLowerCase() &&
      candidate.password === password,
  );

  if (!user) {
    res.status(401).json({ message: 'Invalid email or password.' });
    return;
  }

  // Never send the password back to the client.
  const { password: _password, ...publicUser } = user;
  res.json({ message: 'Login successful', user: publicUser });
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
