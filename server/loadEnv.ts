import { config } from "dotenv";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** Load `.env` from project root (not cwd), so `npm run server` works from any directory. */
const serverDir = dirname(fileURLToPath(import.meta.url));
config({ path: join(serverDir, "..", ".env") });
