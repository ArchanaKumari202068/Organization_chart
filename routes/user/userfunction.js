import express from "express";
import fs from "fs";
import path from "path";
import multer from "multer";
import ExcelJS from "exceljs";
import { fileURLToPath } from "url";
import UserModel from "../../models/UserModel.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Multer setup
const upload = multer({ dest: uploadDir });

/**
 * User Validation
 */
async function validateUser(newUser) {
  const errors = [];

  const rules = [
    {
      condition: !newUser.userId || newUser.userId.trim() === "",
      message: "userId is required.",
    },
    {
      condition: newUser.userId && !/^[A-Za-z0-9]+$/.test(newUser.userId),
      message: "userId must be alphanumeric only.",
    },
    {
      condition: !newUser.firstName || !/^[A-Za-z]+$/.test(newUser.firstName),
      message: "firstName is required and must contain only alphabets.",
    },
    {
      condition: newUser.lastName && !/^[A-Za-z]+$/.test(newUser.lastName),
      message: "lastName must contain only alphabets.",
    },
    {
      condition:
        !newUser.emailId ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(newUser.emailId),
      message: "Valid emailId ending with .com or .in is required.",
    },
    {
      condition: newUser.emailId && !/\.(com|in)$/i.test(newUser.emailId),
      message: "emailId must end with .com or .in",
    },
  ];

  for (const rule of rules) {
    if (rule.condition) errors.push(rule.message);
  }

  // userId and emailId uniqueness check
  if (newUser.userId) {
    const existingUser = await UserModel.findOne({ userId: newUser.userId });
    if (existingUser) errors.push("userId must be unique.");
  }
  if (newUser.emailId) {
    const existingEmail = await UserModel.findOne({ emailId: newUser.emailId });
    if (existingEmail) errors.push("emailId must be unique.");
  }

  return { isValid: errors.length === 0, errors };
}

/**
 * Excel to JSON Converter (Streaming)
 */
async function excelToJsonStream(filePath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);

  const sheet = workbook.worksheets[1];
  if (!sheet) throw new Error(`Sheet at index ${sheetIndex} not found.`);

  const headers = [];
  const rows = [];

  sheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
    const values = row.values;

    if (rowNumber === 1) {
      for (let i = 1; i < values.length; i++) {
        headers.push(String(values[i]).trim());
      }
    } else {
      const obj = {};
      headers.forEach((header, i) => {
        let cellValue = values[i + 1] ?? "";

        if (typeof cellValue === "object" && cellValue.text) {
          cellValue = cellValue.text;
        }

        if (typeof cellValue === "string") {
          cellValue = cellValue.trim();
        }

        if (
          header.toLowerCase() === "emailid" &&
          typeof cellValue === "string"
        ) {
          cellValue = cellValue.toLowerCase();
        }

        obj[header] = cellValue;
      });
      rows.push(obj);
    }
  });

  return rows;
}

export async function userConvertion(filePath) {
  const rows = await excelToJsonStream(filePath);
  console.log(` rows ${rows}`);
  console.log(` rows ${JSON.stringify(rows)}`);

  const jsonData = await excelToJsonStream(filePath);

  console.log(` jsonData ${JSON.stringify(jsonData)}`);

  // wipe the collection before inserting fresh user data

  await UserModel.deleteMany({});

  // Insert into MongoDB and get documents with _id
  const insertedDocs = await UserModel.insertMany(jsonData);

  console.log(` insertedDocs ${insertedDocs}`);

  // Attach the _id back into JSON objects
  const userjsonWithIds = insertedDocs.map((doc) => ({
    _id: doc._id,
    userId: doc.userId,
    firstName: doc.firstName,
    lastName: doc.lastName,
    emailId: doc.emailId,
  }));

  console.log(` userjsonWithIds ${userjsonWithIds}`);

  
  return userjsonWithIds;
}
