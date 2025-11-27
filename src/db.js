const mongoose = require('mongoose');

async function connect(uri) {
  try {
    await mongoose.connect(uri, {
      // options modernes de Mongoose 7+ n'ont plus besoin des flags legacy
    });
    console.log('✅ MongoDB connecté');
  } catch (err) {
    console.error('❌ Erreur connexion MongoDB', err);
    process.exit(1);
  }
}

module.exports = { connect };
