import { TryCatch } from "../../helpers/tryCatch.js"
import Contact from "../../model/contact.model.js"

export const getAllContacts = TryCatch(async (req, res) => {
    const contacts = await Contact.findOne()
    return res.json({
        message: "Lấy tất cả thông tin liên hệ",
        contacts
    })
})