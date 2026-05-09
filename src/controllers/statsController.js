const Vente = require('../models/Vente');


// =====================================================
// ✅ VENTES PAR JOUR (TRI RÉCENT → ANCIEN)
// =====================================================
async function venteParJour(req, res) {
  try {
    const agg = await Vente.aggregate([
      {
        $addFields: {
          day: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$date_livraison"
            }
          }
        }
      },
      {
        $group: {
          _id: "$day",
          total_montant: { $sum: "$montant" },
          total_qte: { $sum: "$quantite" }
        }
      },

      // 🔥 TRI DU PLUS RÉCENT AU PLUS ANCIEN
      { $sort: { _id: -1 } }
    ]);

    res.json(agg);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}



// =====================================================
// ✅ VENTES PAR MOIS (TRI RÉCENT → ANCIEN)
// =====================================================
async function venteParMois(req, res) {
  try {
    const agg = await Vente.aggregate([
      {
        $addFields: {
          month: {
            $dateToString: {
              format: "%Y-%m",
              date: "$date_livraison"
            }
          }
        }
      },
      {
        $group: {
          _id: "$month",
          total_montant: { $sum: "$montant" },
          total_qte: { $sum: "$quantite" }
        }
      },

      // 🔥 TRI DU PLUS RÉCENT AU PLUS ANCIEN
      { $sort: { _id: -1 } }
    ]);

    res.json(agg);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}



// =====================================================
// ✅ STATISTIQUE PAR ROULEAU (VERSION FINALE CORRIGÉE)
// =====================================================
async function parRouleau(req, res) {
  try {

    const agg = await Vente.aggregate([

      // regrouper ventes par rouleau
      {
        $group: {
          _id: "$rouleau",
          total_vendu: { $sum: "$quantite" },
          total_montant: { $sum: "$montant" }
        }
      },

      // joindre collection rouleaux
      {
        $lookup: {
          from: "rouleaux",
          localField: "_id",
          foreignField: "_id",
          as: "rouleau"
        }
      },

      {
        $unwind: {
          path: "$rouleau",
          preserveNullAndEmptyArrays: true
        }
      },

      // 🔥 PROJECTION CORRIGÉE (TRÈS IMPORTANT)
      {
        $project: {
          rouleau: {
            _id: "$rouleau._id",
            date_achat: "$rouleau.date_achat",
            quantite_produite: "$rouleau.quantite_produite",
            comment: "$rouleau.comment" // ✅ DESIGNATION OK
          },
          total_vendu: 1,
          total_montant: 1
        }
      },

      // 🔥 TRI PAR DATE D’ACHAT (RÉCENT → ANCIEN)
      {
        $sort: {
          "rouleau.date_achat": -1
        }
      }

    ]);

    res.json(agg);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}



// =====================================================
// EXPORTS
// =====================================================
module.exports = {
  venteParJour,
  venteParMois,
  parRouleau
};