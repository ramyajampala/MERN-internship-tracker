const mongoose = require("mongoose");

const internshipSchema = new mongoose.Schema({
  userId: String,
  company: String,
  role: String,
  status: {
    type: String,
    enum: ["Applied", "Interview", "Rejected", "Selected"],
    default: "Applied"
  }
});

module.exports = mongoose.model("Internship", internshipSchema);