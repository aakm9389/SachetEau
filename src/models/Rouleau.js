const mongoose = require('mongoose');

const RouleauSchema = new mongoose.Schema({
  quantite_achetee: { type: Number, required: true }, // ex: nombre attendu de sachets théoriques
  date_achat: { type: Date, default: Date.now },
  quantite_produite: { type: Number, default: 0 }, // renseigné après production
  restant: { type: Number, default: 0 }, // mis à jour après ventes
  comment: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model('Rouleau', RouleauSchema);
