import Contact from "../../model/contact.model.js";
import { uploadImage, deleteImage } from "../../helpers/cloudinary.js";


export const getContact = async (req, res) =>{
    const contact = await Contact.find({});

    // if(!contact){
    //     return res.json({
    //         message: "Contact không tồn tại"
    //     })
    // }

    return res.json({
        message:"Lấy contact thành công",
        contact
    })
}


export const updateContact = async (req, res) =>{
    const id = req.params.id;

    if(!id){
        return res.json ({
            message:"Id không hợp lệ"
        })
    }

    const contact = await Contact.findById(id);

    if(!contact){
        return res.json({
            message: "Thông tin liên hệ không tồn tại"
        })
    }

    const {brand, email, phone, socials, openingHours, mapEmbedUrl} = req.body;

    if(brand) contact.brand = brand;
    if(email) contact.email = email;
    if(phone) contact.phone = phone;
    if(socials) contact.socials = socials;
    if(openingHours) contact.openingHours = openingHours;
    if(mapEmbedUrl) contact.mapEmbedUrl = mapEmbedUrl;

    const buffer = req.file?.buffer;
    if(buffer){
        const {url, public_id} = await uploadImage(buffer, "contact");
        await deleteImage(contact.logo.imagePublicId);

        contact.logo.imageUrl = url;
        contact.logo.imagePublicId = public_id;
    }

    await contact.save();

    return res.json ({
        message:"Cập nhật thong tin liên hệ thành công",
        contact
    })

}

