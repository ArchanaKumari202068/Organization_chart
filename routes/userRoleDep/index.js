// routes/roleRoutes.js
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { userRoleConvertion } from "./userRoleDep.js";
import { userConvertion } from "../user/userfunction.js";
import { orgConvertion } from "../org/finalOrg.js";
const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}
// Multer setup
const upload = multer({ dest: uploadDir });

// API endpoint

//single route to handle file upload for users, roles, and orgs
router.post("/", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res
      .status(400)
      .json({ success: false, message: "No file uploaded" });
  }

  const filePath = req.file.path;
  const userRoleJson = await userRoleConvertion(filePath);
  const userJson = await userConvertion(filePath);
  const orgJson = await orgConvertion(filePath);
  res.status(201).json({
    success: true,
    message: "Excel uploaded, DB wiped, new data inserted",

    data: {
      userRoleJson,
      userJson,
      orgJson,
    },
  });
});

export default router;
