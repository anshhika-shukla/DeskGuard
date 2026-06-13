const mongoose = require('mongoose');

let mongoServerInstance = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  try {
    if (uri) {
      await mongoose.connect(uri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('MongoDB connected to', uri);
    } else {
      console.warn('No MONGO_URI provided. Falling back to in-memory data store.');
      global.__IN_MEMORY_DB = true;
      const mem = require('../data/inMemory');
      await mem.init();
      console.log('In-memory DB initialized');
    }
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    console.warn('Falling back to in-memory data store due to connection error.');
    global.__IN_MEMORY_DB = true;
    const mem = require('../data/inMemory');
    await mem.init();
    console.log('In-memory DB initialized');
  }
};

process.on('SIGINT', async () => {
  try {
    await mongoose.disconnect();
    if (mongoServerInstance) await mongoServerInstance.stop();
    process.exit(0);
  } catch (e) {
    process.exit(1);
  }
});

module.exports = connectDB;
