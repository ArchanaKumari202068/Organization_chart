/*************************************************
 * SmartMeet Microservices - Meetings
 * UserModel.ts
 * Created by Maniratnam on 03/01/2025
 * Copyright
 *************************************************/

// import plugins
import mongoose, { Schema } from "mongoose";


// schema
const schema = new mongoose.Schema(
  {
    userId: {
      type: String,
      require: true,
    },
    firstName: {
      type: String,
      default: "",
    },
    lastName: {
      type: String,
      default: "",
    },
    emailId: {
      trim: true,
      type: String,
      require: true,
    }, 
  },
  
);

// model
const UserModel = mongoose.model("usermodels", schema);

// export
export default UserModel;
