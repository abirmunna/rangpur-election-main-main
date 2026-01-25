/*
 * An array of routes that are accessible to the public
 * These routes do not require authentication
 * @type {string[]}
 */

export const superAdminRoutes: string[] = ["/admin/users"];

/*
 * An array of routes that are used for the authentication process
 * These routes will redirect logged in users to /profile
 * @type {string[]}
 */
export const authRoutes = [
  "/signup",
  "/login",
];

/*
 * The prefix for the authentication API routes
 * Routes that start with this prefix are used for authentication
 * @type {string}
 */
export const apiAuthPrefix = "/api/auth";

/*
 * The default redirect route after a successful login
 * This route is used when the user is redirected after a successful login
 * @type {string}
 */
export const DEFAUTL_AUTH_REDIRECT = "/dashboard";

/*
 * The default redirect route if unauthorized
 * This route is used when the user is redirected if they are not authorized
 * @type {string}
 */
export const DEFAUTL_UNAUTH_REDIRECT = "/login";
