import express from "express";
import dotenv from "dotenv";
import roleRoutes from "../routes/userRoleDep/index.js";

dotenv.config({ debug: false });

const app = express();
app.use(express.json());
app.use("/api/files", roleRoutes)
// Export app to use in db connection
export default app;
