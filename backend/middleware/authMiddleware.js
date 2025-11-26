// This file re-exports the canonical `verifyToken` middleware from verifyToken.js
// to avoid duplicated logic across the codebase. Keep verifyToken.js as the
// single source of truth and import from here only when needed.

import { verifyToken } from "./verifyToken.js";

export { verifyToken };
export default verifyToken;
