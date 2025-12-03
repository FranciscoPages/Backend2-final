const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  first_name: { type: String, required: true },
  last_name:  { type: String, required: true },
  email:      { type: String, required: true, unique: true, lowercase: true },
  age:        { type: Number },
  password:   { type: String, required: true },
  cart:       { type: mongoose.Schema.Types.ObjectId, ref: 'Cart' },
  role:       { type: String, default: 'user' }
  resetToken: {
    type: String,
    default: null
},
resetTokenExpiration: {
    type: Date,
    default: null
}
}); { timestamps: true });

const UserModel = mongoose.model('User', userSchema);
module.exports = UserModel;
