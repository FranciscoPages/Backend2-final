// src/dao/models/TicketModel.js
const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
    // Código único del ticket (string aleatorio o secuencial)
    code: {
        type: String,
        unique: true,
        required: true
    },
    
    // Fecha y hora de la compra
    purchase_datetime: {
        type: Date,
        default: Date.now,
        required: true
    },
    
    // Monto total de la compra
    amount: {
        type: Number,
        required: true
    },
    
    // Email del comprador (debe coincidir con el usuario logueado)
    purchaser: {
        type: String,
        required: true
    },
    
    // Referencia al array de productos comprados, si decides persistirlos en el ticket
    // Aunque para tu proyecto, solo el monto y el purchaser son obligatorios.
    // Opcional: Podrías guardar un resumen de los ítems si lo necesitas:
    items_summary: [{
        product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'products' },
        quantity: { type: Number, required: true },
        price: { type: Number, required: true }
    }]
});

const TicketModel = mongoose.model('Ticket', ticketSchema);

module.exports = TicketModel;