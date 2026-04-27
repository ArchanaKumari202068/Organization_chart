// routes/roleRoutes.js
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import ExcelJS from "exceljs";
import UserRoleModel from "../../models/UserRoleModel.js"; // Mongoose model

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// Read Excel
async function readExcel(filePath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  const sheet = workbook.worksheets[0];

  const headers = [];
  sheet.getRow(1).eachCell((cell, colNumber) => {
    headers[colNumber] = String(cell.value).trim();
  });

  const rows = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const obj = {};
    row.eachCell((cell, colNumber) => {
      const header = headers[colNumber];
      obj[header] = cell.value ? String(cell.value).trim() : "";
    });
    rows.push(obj);
  });

  return rows.map((row) => ({
    id: row.No,
    userRole: row.userRole,
    userDepartment: row.userDepartment,
    reportingTo: row["Reporting Role"] || null,
  }));
}

// Assign hierarchy levels
function assignLevels(items) {
  const map = new Map();
  items.forEach((it) => map.set(it.id, { ...it, level: 0 }));

  function computeLevel(id, path = new Set()) {
    const node = map.get(id);
    if (!node) return 1;
    if (node.level > 0) return node.level;

    if (path.has(id)) {
      node.level = 1;
      return node.level;
    }

    path.add(id);
    if (
      !node.reportingTo ||
      node.reportingTo === "0" ||
      !map.has(node.reportingTo)
    ) {
      node.level = 1;
    } else {
      node.level = computeLevel(node.reportingTo, path) + 1;
    }
    path.delete(id);

    return node.level;
  }

  for (const id of map.keys()) {
    if (map.get(id).level === 0) computeLevel(id, new Set());
  }

  return Array.from(map.values()).map((n) => ({
    userRole: n.userRole,
    userDepartment: n.userDepartment,
    level: n.level,
  }));
}

export const userRoleConvertion = async (filePath) => {
  const rows = await readExcel(filePath);
  const jsonData = assignLevels(rows);

  //  1. Wipe database before inserting
  await UserRoleModel.deleteMany({});

  //  2. Insert into MongoDB and get inserted docs (with _id)
  const insertedDocs = await UserRoleModel.insertMany(jsonData, {
    ordered: false,
  });

  //  3. Add _id into JSON objects
  const finalData = insertedDocs.map((doc) => ({
    _id: doc._id,
    userRole: doc.userRole,
    userDepartment: doc.userDepartment,
    level: doc.level,
  }));

  //  4. Save JSON file (only clean array, no metadata)
  const jsonPath = path.join(
    path.dirname(filePath),
    path.basename(filePath, path.extname(filePath)) + ".json"
  );
  fs.writeFileSync(jsonPath, JSON.stringify(finalData, null, 4), "utf-8");

  return finalData;
};

