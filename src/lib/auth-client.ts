import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";


const isBrowser = typeof window !== 'undefined';
const browserOrigin = isBrowser ? window.location.origin : undefined;

export const authClient = createAuthClient({
  baseURL: browserOrigin || (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  plugins: [jwtClient()],
  fetchOptions: {
    credentials: "include",
  },
});

export type AuthClient = typeof authClient;