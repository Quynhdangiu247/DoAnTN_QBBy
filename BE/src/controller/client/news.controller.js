import {
    TryCatch
} from "../../helpers/tryCatch.js";
import News from "../../model/news.model.js";

export const getAllNews = TryCatch(async (req, res) => {
    const news = await News.find({
        status: true
    }).sort({
        createdAt: -1
    });
    return res.json({
        message: "Lấy tất cả bài viết",
        news
    })
})

export const getByIdNews = TryCatch(async (req, res) => {
    const {
        id
    } = req.params

    const news = await News.findById(id)
    if (!news) {
        return res.json({
            message: "Bài viết không tồn tại",
            news: null
        })
    }
    news.viewCount += 1;
    await news.save();

    return res.json({
        message: "Lấy chi tiết bài viết thành công",
        news,
    });

});