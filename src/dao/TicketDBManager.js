// src/dao/TicketDBManager.js
const TicketModel = require('./models/TicketModel');

class TicketDBManager {
    // 1. Método para generar y guardar el ticket
    async createTicket(ticketData) {
        // Mongoose crea el nuevo documento
        const newTicket = new TicketModel(ticketData); 
        return await newTicket.save();
    }
    
    // (Opcional) Método para buscar tickets por comprador
    async findTicketsByPurchaser(email) {
        return await TicketModel.find({ purchaser: email }).lean();
    }
    
    // Añadir aquí otros métodos CRUD de Ticket
}

// Exportamos la instancia singleton
module.exports = new TicketDBManager();