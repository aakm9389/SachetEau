const mongoose = require('mongoose');

const VenteSchema = new mongoose.Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  quantite: { type: Number, required: true },
  prix_unitaire: { type: Number, required: true },
  montant: { type: Number, required: true },
  date_livraison: { type: Date, required: true },
  livreur: { type: mongoose.Schema.Types.ObjectId, ref: 'Livreur' },
  rouleau: { type: mongoose.Schema.Types.ObjectId, ref: 'Rouleau', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Vente', VenteSchema);
