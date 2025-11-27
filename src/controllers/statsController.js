const Vente = require('../models/Vente');

// total montant & qte par jour
async function venteParJour(req, res) {
  try {
    const agg = await Vente.aggregate([
      { $addFields: { day: { $dateToString: { format: "%Y-%m-%d", date: "$date_livraison" } } } },
      { $group: { _id: "$day", total_montant: { $sum: "$montant" }, total_qte: { $sum: "$quantite" } } },
      { $sort: { _id: 1 } }
    ]);
    res.json(agg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// total montant & qte par mois
async function venteParMois(req, res) {
  try {
    const agg = await Vente.aggregate([
      { $addFields: { month: { $dateToString: { format: "%Y-%m", date: "$date_livraison" } } } },
      { $group: { _id: "$month", total_montant: { $sum: "$montant" }, total_qte: { $sum: "$quantite" } } },
      { $sort: { _id: 1 } }
    ]);
    res.json(agg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// sachets vendus par rouleau (qte) et montant par rouleau
async function parRouleau(req, res) {
  try {
    const agg = await Vente.aggregate([
      { $group: { _id: "$rouleau", total_vendu: { $sum: "$quantite" }, total_montant: { $sum: "$montant" } } },
      { $lookup: { from: "rouleaux", localField: "_id", foreignField: "_id", as: "rouleau" } },
      { $unwind: { path: "$rouleau", preserveNullAndEmptyArrays: true } },
      { $project: { rouleau: { _id: "$rouleau._id", date_achat: "$rouleau.date_achat", quantite_produite: "$rouleau.quantite_produite" }, total_vendu: 1, total_montant:1 } }
    ]);
    res.json(agg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { venteParJour, venteParMois, parRouleau };
