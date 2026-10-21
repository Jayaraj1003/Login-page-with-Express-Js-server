/**
 * Standalone mock API server for development.
 *
 * Run with:  npm run api   (or: node server/api-server.mjs)
 *
 * The Angular dev server (ng serve) does NOT execute the Express middleware
 * written in src/server.ts, so /api requests are proxied to this server via
 * src/proxy.conf.json during development.
 *
 * In production SSR mode (ng build + serve:ssr), the same /api/login endpoint
 * is provided directly by src/server.ts.
 */
import express from 'express';

const app = express();
app.use(express.json());

/**
 * User store (development only).
 * NOTE: this mirrors the data in src/app/Constant/constant.ts (GlobalConstant.userList),
 * which is used by the production endpoint in src/server.ts.
 */
const users = [
  { email: 'jayaraj@gmail.com', password: 'Pass@123', fullName: 'Jayaraj', mobile: '5550101001', role: 'admin' },
  { email: 'dharanishree@gmail.com', password: 'Pass@123', fullName: 'Dharanishree', mobile: '5550101002', role: 'user' },
  { email: 'ravi@yahoo.com', password: 'Pass@123', fullName: 'Ravi', mobile: '5550101003', role: 'user' },
  { email: 'Geroge.samson@gmail.com', password: 'Pass@123', fullName: 'Geroge Samson', mobile: '5550101004', role: 'user' },
  { email: 'jayaraj.a@tataelectronics.com', password: 'Hello!23', fullName: 'Jayaraj.A', mobile: '5550101005', role: 'admin' },
  { email: 'peter@apple.com', password: 'Pass@123', fullName: 'Peter', mobile: '5550101006', role: 'user' },
];

/** Fields that are safe to return to the client. */
function toPublicUser(user) {
  return {
    email: user.email,
    fullName: user.fullName,
    mobile: user.mobile,
    role: user.role,
  };
}

app.post('/api/login', (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required.' });
    return;
  }

  const user = users.find(
    (candidate) =>
      candidate.email.toLowerCase() === String(email).toLowerCase() &&
      candidate.password === password,
  );

  if (!user) {
    res.status(401).json({ message: 'Invalid email or password.' });
    return;
  }

  res.json({ message: 'Login successful', user: toPublicUser(user) });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
