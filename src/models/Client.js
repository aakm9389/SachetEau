const mongoose = require('mongoose');

const ClientSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  fullname: { type: String, required: true },
  address: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model('Client', ClientSchema);
