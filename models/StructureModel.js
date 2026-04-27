/*************************************************
 * SmartMeet microservices - Admin
 * StructureModel.ts
 * Created by Maniratnam on 10/01/2025
 * Copyright
 *************************************************/

// import plugins
import mongoose from "mongoose";

// schema
const schema = new mongoose.Schema({
  expanded: {
    type: Boolean,
    default: true,
  },
  type: {
    type: String,
    default: "person",
  },
  data: {
    isAdmin: {
      type: Boolean,
      default: false,
    },
    level: {
      type: Number,
      require: true,
    },
    isEmpty: {
      type: Boolean,
      default: false,
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "adminmodels",
      default: null,
    },
    userRoleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "userrolemodels",
      default: null,
    },
    userRole: {
      type: String,
      default: "",
    },
    userDepartment: {
      type: String,
      default: "",
    },
  },
  children: [],
});

// model
const StructureModel = mongoose.model("structuremodels", schema);

// export
export default StructureModel;
