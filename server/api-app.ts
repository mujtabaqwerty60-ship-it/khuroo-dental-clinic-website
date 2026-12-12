import express from "express";
import { registerClinicApi } from "./clinic-api";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "24kb" }));
app.use(express.urlencoded({ extended: false, limit: "8kb" }));
registerClinicApi(app);
app.use("/api", (_req, res) => res.status(404).json({ error: "API route not found" }));
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("[API] Unhandled request error", error instanceof Error ? error.message : "unknown");
  res.status(500).json({ error: "The request could not be completed" });
});

export default app;
