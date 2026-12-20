import json from "../config.json";

// Backend base URL. Set NEXT_PUBLIC_API_URL in the host's environment
// (e.g. Vercel) to override config.json without touching code.
const config = {
  url: (process.env.NEXT_PUBLIC_API_URL || json.url).replace(/\/+$/, ""),
};

export default config;
