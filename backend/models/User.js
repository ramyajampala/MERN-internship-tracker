const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },

  email: {
    type: String,
    required: true,
    unique: true
  },

  password: {
    type: String,
    required: true
  },

  internship: {
    type: String,
    default: "Not Started"
  },

  company: {
    type: String,
    default: "N/A"
  },

  role: {
    type: String,
    default: "Student"
  }
});

module.exports = mongoose.model("User", userSchema);