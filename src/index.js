require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const { connect } = require('./db');
const apiRoutes = require('./routes/api');

const app = express();
app.use(morgan('dev'));
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('🔴 MONGO_URI non défini dans .env');
  process.exit(1);
}

connect(MONGO_URI);

app.use('/api', apiRoutes);

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
