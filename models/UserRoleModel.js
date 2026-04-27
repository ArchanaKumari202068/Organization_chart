/*************************************************
 * SmartMeet microservices - Admin
 * UserRoleModel.ts
 * Created by Maniratnam on 03/01/2025
 * Copyright
 *************************************************/

// import plugins
import mongoose from "mongoose";

// schema
const schema = new mongoose.Schema(
  {
    userRole: {
      type: String,
      default: "",
    },
    userDepartment: {
      type: String,
      default: "",
    },
    level: {
      type: Number,
      require: true,
    }
  }

);

// model
const UserRoleModel = mongoose.model("userrolemodels", schema);

// export
export default UserRoleModel;
