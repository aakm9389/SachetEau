const express = require('express');
const router = express.Router();

const Client = require('../models/Client');
const Livreur = require('../models/Livreur');
const Rouleau = require('../models/Rouleau');
const Vente = require('../models/Vente');
const { venteParJour, venteParMois, parRouleau } = require('../controllers/statsController');

/* --- Clients --- */
// créer client
router.post('/clients', async (req, res) => {
  try {
    const c = new Client(req.body);
    await c.save();
    res.status(201).json(c);
  } catch (err) { res.status(400).json({ error: err.message }); }
});
// lister clients
router.get('/clients', async (req, res) => {
  const list = await Client.find().sort({ createdAt: -1 });
  res.json(list);
});

/* --- Livreurs --- */
router.post('/livreurs', async (req, res) => {
  try {
    const l = new Livreur(req.body);
    await l.save();
    res.status(201).json(l);
  } catch (err) { res.status(400).json({ error: err.message }); }
});
router.get('/livreurs', async (req, res) => {
  const list = await Livreur.find().sort({ createdAt: -1 });
  res.json(list);
});

/* --- Rouleaux --- */
// ajouter achat rouleau
router.post('/rouleaux', async (req, res) => {
  try {
    const r = new Rouleau({
      quantite_achetee: req.body.quantite_achetee || 1,
      date_achat: req.body.date_achat ? new Date(req.body.date_achat) : new Date(),
      quantite_produite: 0,
      restant: 0,
      comment: req.body.comment || ""
    });
    await r.save();
    res.status(201).json(r);
  } catch (err) { res.status(400).json({ error: err.message }); }
});
router.get('/rouleaux', async (req, res) => {
  const list = await Rouleau.find().sort({ date_achat: -1 });
  res.json(list);
});

// déclarer production (après machine)
router.post('/rouleaux/:id/produire', async (req, res) => {
  try {
    const { quantite_produite } = req.body;
    const r = await Rouleau.findById(req.params.id);
    if (!r) return res.status(404).json({ error: 'Rouleau non trouvé' });
    r.quantite_produite = quantite_produite;
    r.restant = quantite_produite;
    await r.save();
    res.json(r);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

/* --- Ventes --- */
router.post('/ventes', async (req, res) => {
  try {
    const { client, quantite, prix_unitaire, date_livraison, livreur, rouleau } = req.body;
    if (!client || !quantite || !prix_unitaire || !date_livraison || !rouleau)
      return res.status(400).json({ error: 'Champs manquants' });

    const r = await Rouleau.findById(rouleau);
    if (!r) return res.status(400).json({ error: 'Rouleau invalide' });

    if ((r.restant || 0) < quantite) return res.status(400).json({ error: 'Stock insuffisant dans le rouleau' });

    const montant = quantite * prix_unitaire;
    const v = new Vente({ client, quantite, prix_unitaire, montant, date_livraison: new Date(date_livraison), livreur, rouleau });
    await v.save();

    r.restant = r.restant - quantite;
    if (r.restant < 0) r.restant = 0;
    await r.save();

    res.status(201).json(v);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.get('/ventes', async (req, res) => {
  const list = await Vente.find().populate('client livreur rouleau').sort({ date_livraison: -1 });
  res.json(list);
});

/* --- Stats --- */
router.get('/stats/vente-par-jour', venteParJour);
router.get('/stats/vente-par-mois', venteParMois);
router.get('/stats/par-rouleau', parRouleau);

/* health */
router.get('/', (req, res) => res.json({ status: 'ok' }));

module.exports = router;
