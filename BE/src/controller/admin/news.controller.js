import {
    deleteImage,
    deleteImages,
    uploadImage
} from "../../helpers/cloudinary.js";
import News from "../../model/news.model.js"

export const getAllNews = async (req, res) => {
    const news = await News.find();

    if (news.length === 0) {
        return res.json({
            message: "Không có bài viết"
        });
    }

    return res.json({
        message: "Lấy tất cả bài viết thành công",
        news
    });
};

export const getNewsById = async (req, res) => {
    const id = req.params.id;

    const news = await News.findById(id);
    if (!news) {
        return res.json({
            message: "Bài viết không tồn tại"
        })
    }
    return res.json({
        message: "Lấy thông tin bài biết thành công",
        news
    })
}

export const createNews = async (req, res) => {
    const {
        title,
        summary,
        content,
        listImages,
        status
    } = req.body;

    if (!title || !summary || !content) {
        return res.status(400).json({
            message: "Vui lòng nhập đầy đủ dữ liệu"
        });
    }

    const author = req.userId;

    if (!req.file?.buffer) {
        return res.status(400).json({
            message: "Vui lòng gửi ảnh thumbnail"
        });
    }

    const {url, public_id} = await uploadImage(req.file?.buffer, "news");

    const news = await News.create({
        title,
        summary,
        content,
        listImages,
        status,
        thumbnail: {
            url,
            publicId: public_id
        },
        author
    });

    return res.status(201).json({
        message: "Tạo bài viết thành công",
        news
    });
};


export const updateNewsById = async (req, res) => {
    const id = req.params.id;
    if(!id){
        return res.json({
            message:"Id không tồn tại"
        })
    }

    const news = await News.findById(id);

    if (!news) {
        return res.status(404).json({
            message: "Bài viết không tồn tại"
        });
    }

    const {
        title,
        summary,
        content,
        listImages,
        status
    } = req.body;

    if(req.file?.buffer){
        const { url, public_id } = await uploadImage(req.file.buffer, "news");
        await deleteImage(news.thumbnail.publicId);
        news.thumbnail.url = url;
        news.thumbnail.publicId = public_id;
    }


    if (title !== undefined) news.title = title;
    if (summary !== undefined) news.summary = summary;
    if (content !== undefined) news.content = content;
    if (listImages !== undefined) news.listImages = listImages;
    news.status = status;
    await news.save();
    return res.json({
        message:"Cập nhật bài viết thành công",
        news
    })
   
}

export const deleteNews = async(req, res) => {
    const id = req.params.id;

    if(!id){
        return res.json({
            message: "ID không tồn tại"
        })
    }
    const news = await News.findById(id);

    if (!news) {
        return res.status(404).json({
            message: "Bài viết không tồn tại"
        });
    }

    await deleteImage(news.thumbnail.publicId);
    const ids = []
    news.listImages.forEach((item) => {
        if(item.publicId){
            ids.push(item.publicId)
        }
    })

    if(ids.length > 0){
        await deleteImages(ids)
    }

    await news.deleteOne();

    return res.json({
        message: "Xóa bài viết thành công"
    })

}