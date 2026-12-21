/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { apiRouter } from "./server/routes/apiRoutes";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Register MVC Router under '/api' prefix
app.use("/api", apiRouter);

// Initialize static files or Vite HMR middleware
async function initializeServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("[MVC Server] Starting in DEVELOPMENT mode, integrating Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("[MVC Server] Starting in PRODUCTION mode, serving static files...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[MVC Server] NihongoMaster Fullstack server running at http://0.0.0.0:${PORT}`);
  });
}

initializeServer().catch((err) => {
  console.error("[MVC Server] Failed to start server:", err);
});
