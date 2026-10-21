export type UserRole = 'admin' | 'user';

export interface User {
    email: string;
    password: string;
    fullName: string;
    mobile: string;
    role: UserRole;
}

/**
 * Server-side user store used by the login API (src/server.ts).
 *
 * The browser never sees this list — credentials are validated by the API and
 * the client only receives the validated user (without the password). The dev
 * API server keeps its own copy at server/api-server.mjs.
 */
export const GlobalConstant: { userList: User[] } = {
    userList: [
        { email: 'jayaraj@gmail.com', password: 'Pass@123', fullName: 'Jayaraj', mobile: '5550101001', role: 'admin' },
        { email: 'dharanishree@gmail.com', password: 'Pass@123', fullName: 'Dharanishree', mobile: '5550101002', role: 'user' },
        { email: 'ravi@yahoo.com', password: 'Pass@123', fullName: 'Ravi', mobile: '5550101003', role: 'user' },
        { email: 'Geroge.samson@gmail.com', password: 'Pass@123', fullName: 'Geroge Samson', mobile: '5550101004', role: 'user' },
        { email: 'jayaraj.a@tataelectronics.com', password: 'Hello!23', fullName: 'Jayaraj.A', mobile: '5550101005', role: 'admin' },
        { email: 'peter@apple.com', password: 'Pass@123', fullName: 'Peter', mobile: '5550101006', role: 'user' },
    ],
};
