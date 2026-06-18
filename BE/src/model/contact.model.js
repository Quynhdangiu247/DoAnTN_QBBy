import mongoose from "mongoose";

const contactSchema = new mongoose.Schema({
    brand: {
        type: String,
        required: true
    },

    logo: {
        imageUrl: {
            type: String,
            required: true,
        },
        imagePublicId: {
            type: String,
            required: true,
        },
    },

    email: {
        type: String,
    },

    phone: {
        type: String,
    },

    socials: {
        facebook: String,
        tiktok: String,
        instagram: String
    },

    openingHours: {
        weekday: String,   
        weekend: String,
    },

    mapEmbedUrl: {
        type: String,
    }

}, {
    timestamps: true
});

const Contact = mongoose.model('Contact', contactSchema);
export default Contact;