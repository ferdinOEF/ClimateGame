// Section 42.6: /api/festa-board (Vercel Node function): GET the Festa board's top 10 or a place, POST a finished day.
// The handler is in server/festa/; this file only hands it the request.
import { festaBoardHandler } from "./_lib/festa.mjs";

export default festaBoardHandler;
