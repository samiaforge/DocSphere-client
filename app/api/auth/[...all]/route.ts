import dns from "node:dns";

import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";

const handlers = toNextJsHandler(auth);

/**
 * Node's DNS resolver can initialize with an unreachable DNS server (for
 * example a stale 127.0.0.1 stub), which makes MongoDB's `mongodb+srv` lookup
 * fail with `querySrv ECONNREFUSED` and every auth request return 500.
 *
 * Configuring the servers at module load is not enough in Next.js because the
 * request is handled in a different context, so apply them right before
 * Better Auth processes each request.
 */
function withWorkingDns(handler: (request: Request) => Promise<Response>) {
  return (request: Request) => {
    dns.setServers(["8.8.8.8", "8.8.4.4"]);
    return handler(request);
  };
}

export const GET = withWorkingDns(handlers.GET);
export const POST = withWorkingDns(handlers.POST);
