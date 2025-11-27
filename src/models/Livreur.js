const mongoose = require('mongoose');

const LivreurSchema = new mongoose.Schema({
  numero: { type: String, required: true, unique: true },
  fullname: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Livreur', LivreurSchema);
