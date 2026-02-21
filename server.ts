import express from "express";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Proxy for GitLab API to handle CORS and auth
  app.get("/api/gitlab/mr", async (req, res) => {
    const { projectId, mrIid } = req.query;
    const token = process.env.GITLAB_TOKEN;
    const baseUrl = process.env.GITLAB_BASE_URL || "https://gitlab.com";

    if (!projectId || !mrIid) {
      return res.status(400).json({ error: "Missing projectId or mrIid" });
    }

    if (!token) {
      return res.status(500).json({ error: "GITLAB_TOKEN not configured on server" });
    }

    try {
      // Fetch MR details
      const mrResponse = await fetch(`${baseUrl}/api/v4/projects/${projectId}/merge_requests/${mrIid}`, {
        headers: { "PRIVATE-TOKEN": token }
      });
      const mrData = await mrResponse.json();

      // Fetch MR diffs
      const diffResponse = await fetch(`${baseUrl}/api/v4/projects/${projectId}/merge_requests/${mrIid}/diffs`, {
        headers: { "PRIVATE-TOKEN": token }
      });
      const diffData = await diffResponse.json();

      res.json({ mr: mrData, diffs: diffData });
    } catch (error) {
      console.error("GitLab API error:", error);
      res.status(500).json({ error: "Failed to fetch data from GitLab" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
