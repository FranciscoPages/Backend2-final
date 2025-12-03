// src/dao/models/ProductModel.js
import mongoose from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const productCollection = "products";

const productSchema = mongoose.Schema({
    title: {
        type: String,
        required: true, // Usamos 'required' en lugar de 'require'
        trim: true // Elimina espacios en blanco al inicio/final (Buena práctica)
    },
    description: {
        type: String,
        required: true
    },
    code: {
        type: String,
        required: true,
        unique: true // 🌟 MEJORA CLAVE: Asegura que no haya códigos duplicados (Unicidad)
    },
    price: {
        type: Number,
        required: true,
        min: 0 // 🌟 MEJORA CLAVE: El precio no puede ser negativo (Validación)
    },
    stock: {
        type: Number,
        required: true,
        default: 0,
        min: 0 // 🌟 MEJORA CLAVE: El stock no puede ser negativo (Validación)
    },
    category: {
        type: String,
        required: true,
        index: true // 🌟 MEJORA CLAVE: Optimiza las búsquedas por categoría
    },
    thumbnails: {
        type: [String], // Usamos [String] para ser explícitos con el tipo Array
        required: false,
        default: []
    },
    status: {
        type: Boolean,
        default: true
    },
    // Opcional: Para el manejo avanzado de roles (quién creó el producto)
    owner: {
        type: String,
        default: 'admin' 
        // Si usas Mongoose, considera usar 'ref' para relacionar con el UserModel
    }
}, {
    timestamps: true // 🌟 MEJORA CLAVE: Agrega createdAt y updatedAt automáticamente
});

productSchema.plugin(mongoosePaginate);

const productModel = mongoose.model(productCollection, productSchema);

export default productModel;