const express = require('express');
const router = express.Router();

const Client = require('../models/Client');
const Livreur = require('../models/Livreur');
const Rouleau = require('../models/Rouleau');
const Vente = require('../models/Vente');
const { venteParJour, venteParMois, parRouleau } = require('../controllers/statsController');



/* =====================================================
   ==================== CLIENTS ========================
===================================================== */

// créer client
router.post('/clients', async (req, res) => {
  try {
    const c = new Client(req.body);
    await c.save();
    res.status(201).json(c);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// lister clients
router.get('/clients', async (req, res) => {
  const list = await Client.find().sort({ createdAt: -1 });
  res.json(list);
});


// ✅ modifier client
router.put('/clients/update/:id', async (req, res) => {
  try {
    const c = await Client.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!c)
      return res.status(404).json({ error: 'Client non trouvé' });

    res.json(c);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// ✅ supprimer client
router.delete('/clients/delete/:id', async (req, res) => {
  try {
    const c = await Client.findByIdAndDelete(req.params.id);

    if (!c)
      return res.status(404).json({ error: 'Client non trouvé' });

    res.json({ message: 'Client supprimé' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});



/* =====================================================
   ==================== LIVREURS =======================
===================================================== */

router.post('/livreurs', async (req, res) => {
  try {
    const l = new Livreur(req.body);
    await l.save();
    res.status(201).json(l);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/livreurs', async (req, res) => {
  const list = await Livreur.find().sort({ createdAt: -1 });
  res.json(list);
});



/* =====================================================
   ==================== ROULEAUX =======================
===================================================== */

// ajouter achat rouleau
router.post('/rouleaux', async (req, res) => {
  try {
    const r = new Rouleau({
      quantite_achetee: req.body.quantite_achetee || 1,
      date_achat: req.body.date_achat
        ? new Date(req.body.date_achat)
        : new Date(),
      quantite_produite: 0,
      restant: 0,
      comment: req.body.comment || ""
    });

    await r.save();
    res.status(201).json(r);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/rouleaux', async (req, res) => {
  const list = await Rouleau.find().sort({ date_achat: -1 });
  res.json(list);
});


// déclarer production
router.post('/rouleaux/:id/produire', async (req, res) => {
  try {
    const { quantite_produite } = req.body;

    const r = await Rouleau.findById(req.params.id);
    if (!r)
      return res.status(404).json({ error: 'Rouleau non trouvé' });

    r.quantite_produite = quantite_produite;
    r.restant = quantite_produite;

    await r.save();

    res.json(r);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});



/* =====================================================
   ===================== VENTES ========================
===================================================== */

// créer vente
router.post('/ventes', async (req, res) => {
  try {
    const {
      client,
      quantite,
      prix_unitaire,
      date_livraison,
      livreur,
      rouleau
    } = req.body;

    if (!client || !quantite || !prix_unitaire || !date_livraison || !rouleau)
      return res.status(400).json({ error: 'Champs manquants' });

    const r = await Rouleau.findById(rouleau);
    if (!r)
      return res.status(400).json({ error: 'Rouleau invalide' });

    if ((r.restant || 0) < quantite)
      return res.status(400).json({ error: 'Stock insuffisant' });

    const montant = quantite * prix_unitaire;

    const v = new Vente({
      client,
      quantite,
      prix_unitaire,
      montant,
      date_livraison: new Date(date_livraison),
      livreur,
      rouleau
    });

    await v.save();

    r.restant -= quantite;
    if (r.restant < 0) r.restant = 0;

    await r.save();

    res.status(201).json(v);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// lister ventes
router.get('/ventes', async (req, res) => {
  const list = await Vente.find()
    .populate('client livreur rouleau')
    .sort({ date_livraison: -1 });

  res.json(list);
});


// ✅ modifier vente
router.put('/ventes/update/:id', async (req, res) => {
  try {
    const { quantite, prix_unitaire } = req.body;

    const v = await Vente.findById(req.params.id);
    if (!v)
      return res.status(404).json({ error: 'Vente non trouvée' });

    v.quantite = quantite ?? v.quantite;
    v.prix_unitaire = prix_unitaire ?? v.prix_unitaire;
    v.montant = v.quantite * v.prix_unitaire;

    await v.save();

    res.json(v);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// ✅ supprimer vente
router.delete('/ventes/delete/:id', async (req, res) => {
  try {
    const v = await Vente.findByIdAndDelete(req.params.id);

    if (!v)
      return res.status(404).json({ error: 'Vente non trouvée' });

    res.json({ message: 'Vente supprimée' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});



/* =====================================================
   ====================== STATS ========================
===================================================== */

router.get('/stats/vente-par-jour', venteParJour);
router.get('/stats/vente-par-mois', venteParMois);
router.get('/stats/par-rouleau', parRouleau);



/* =====================================================
   ====================== HEALTH =======================
===================================================== */

router.get('/', (req, res) => res.json({ status: 'ok' }));


module.exports = router;