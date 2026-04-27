//org/finalOrg.js
import XLSX from "xlsx";
import UserRoleModel from "../../models/UserRoleModel.js";
import StructureModel from "../../models/StructureModel.js";
import path from "path";
/**
 * Read Excel sheet into clean array of rows
 */
function readExcel(filePath) {
  const workbook = XLSX.readFile(filePath);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
  return rows.map((r) => {
    const clean = {};
    Object.keys(r).forEach((k) => (clean[k.trim()] = r[k]));
    return clean;
  });
}

/**
 * Build tree from flat rows
 */
function buildHierarchy(rows) {
  const map = {};

  rows.forEach((r) => {
    const id = parseInt(r.No, 10);
    const parentId = parseInt(r["Reporting Role"] || 0, 10);

    map[id] = {
      userRole: (r.userRole || "").trim(),
      userDepartment: (r.userDepartment || "").trim(),
      level: 0, // will fill later
      userRoleId: null, // will fill later
      children: [],
      parentId,
    };
  });

  const roots = [];
  for (const id in map) {
    const node = map[id];
    if (node.parentId && node.parentId !== 0) {
      map[node.parentId]?.children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

/**
 * Recursively set level numbers
 */
function setLevels(nodes, lvl = 1) {
  for (const n of nodes) {
    n.level = lvl;
    if (n.children.length) setLevels(n.children, lvl + 1);
  }
}

/**
 * Recursively attach userRoleId from UserRoleModel
 */
async function attachRoleIds(nodes) {
  for (const n of nodes) {
    const roleDoc = await UserRoleModel.findOne({
      userRole: n.userRole,
    }).lean();
    n.userRoleId = roleDoc ? roleDoc._id : null;
    if (n.children.length) await attachRoleIds(n.children);
  }
}

/**
 * Import Excel -> MongoDB
 */
const orgConvertion = async function organizationData(excelPath) {
  console.log("organConvertion called");
  const rows = readExcel(excelPath);
  const roots = buildHierarchy(rows);
  setLevels(roots, 1);
  await attachRoleIds(roots);
  // wipe old data
  await StructureModel.deleteMany({});
  // insert new data
  const result = await StructureModel.insertMany(roots);
  return roots;
};
export { orgConvertion };
