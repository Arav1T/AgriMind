const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();
const mongoose = require('mongoose');

(async () => {
  try {
    console.log('DNS Servers:', dns.getServers());

    await mongoose.connect(process.env.MONGO_DB);

    console.log('MongoDB Connected Successfully');
  } catch (err) {
    console.error(err);
  }
})();