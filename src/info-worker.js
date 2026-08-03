/**
 * eazpire-info-portals — universe.eazpire.com + roadmap.eazpire.com
 *
 * Public marketing portals (no auth). Map/Matrix stay on separate workers.
 * Deploy: npm run deploy:info (wrangler-info.toml)
 */

import { json, getCorsHeaders } from "./utils/response.js";
import { handleInfoPortalRequest } from "./features/info/infoPortalHost.js";

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      const cors = getCorsHeaders(request);
      return new Response(null, { status: 204, headers: cors });
    }

    const portalResp = await handleInfoPortalRequest(request, env);
    if (portalResp) return portalResp;

    const cors = getCorsHeaders(request);
    return json({ ok: false, error: "not_found" }, 404, cors);
  },
};
