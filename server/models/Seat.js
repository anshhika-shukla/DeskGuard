const mongoose = require('mongoose');
const { Schema } = mongoose;

const seatSchema = new Schema({
  seatNumber: { type: String, required: true, unique: true },
  status: { type: String, enum: ['available', 'occupied', 'away'], default: 'available' },
  bookedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  bookedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Seat', seatSchema);
