// src/repositories/TicketRepository.js
const TicketDAO = require('../dao/TicketDBManager'); // Llama al DAO de Ticket

class TicketRepository {
    constructor() {
        this.dao = TicketDAO;
    }

    // Método que llama al DAO para crear un ticket
    async create(ticketData) {
        const newTicket = await this.dao.createTicket(ticketData);
        return newTicket;
    }
    
    // Puedes añadir métodos aquí para transformar el resultado a un DTO de Ticket si lo requieres.
}

module.exports = new TicketRepository();