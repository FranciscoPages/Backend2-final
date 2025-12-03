// src/services/CartService.js
const CartRepository = require('../repositories/CartRepository');
const ProductRepository = require('../repositories/ProductRepository');
const TicketRepository = require('../repositories/TicketRepository'); // Asumimos que lo tienes
const crypto = require('crypto');

class CartService {
    constructor() {
        this.cartRepository = new CartRepository();
        this.productRepository = new ProductRepository();
        this.ticketRepository = new TicketRepository(); // Para crear el ticket
    }
    
    async finalizePurchase(cartId, purchaserEmail) {
        const cart = await this.cartRepository.getCartById(cartId);
        if (!cart) throw new Error('Carrito no encontrado.');

        const productsToPurchase = [];
        const productsFailedToPurchase = [];
        let totalAmount = 0;

        // 1. Iterar, verificar stock, y actualizar stock
        for (const item of cart.products) {
            const productId = item.product._id;
            const quantity = item.quantity;
            
            // Llama al ProductRepository para obtener info de stock (desde Mongoose)
            const productInfo = await this.productRepository.findById(productId); 

            if (productInfo && productInfo.stock >= quantity) {
                // Éxito: Descontar stock y registrar la compra
                productsToPurchase.push({
                    product: productId,
                    quantity: quantity,
                    price: productInfo.price
                });
                totalAmount += productInfo.price * quantity;

                // Descontar Stock (Llamada al Product Repository)
                const newStock = productInfo.stock - quantity;
                await this.productRepository.updateStock(productId, newStock);

            } else {
                // Falla: Registrar el ID del producto que no se pudo comprar
                productsFailedToPurchase.push(productId);
            }
        }

        // 2. Generar el Ticket solo si hay productos comprados
        if (productsToPurchase.length > 0) {
            const ticketData = {
                code: crypto.randomBytes(8).toString('hex').toUpperCase(),
                amount: totalAmount,
                purchaser: purchaserEmail,
                // Nota: items_summary requiere que tu TicketRepository lo maneje
                // items_summary: productsToPurchase 
            };
            
            const newTicket = await this.ticketRepository.create(ticketData);

            // 3. Limpiar el carrito de los productos comprados (Llama al Cart Repository)
            await this.cartRepository.removePurchasedProducts(cartId, productsToPurchase);
            
            return {
                ticket: newTicket,
                failed_products: productsFailedToPurchase
            };
        }
        
        // Si no se compró nada
        return {
            ticket: null,
            failed_products: productsFailedToPurchase,
            message: 'No se pudo comprar ningún producto por falta de stock.'
        };
    }
}

module.exports = new CartService();