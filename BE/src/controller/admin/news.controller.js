import {
  deleteImage,
  deleteImages,
  uploadImage,
} from "../../helpers/cloudinary.js";
import News from "../../model/news.model.js";

const parseJsonField = (value, fallback = null) => {
  if (value === undefined || value === null) return fallback;
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }
  return value;
};

const parseListImages = (value) => {
  if (!value) return [];
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return Array.isArray(value) ? value : [];
};

const parsePublicIds = (value) => {
  const parsed = parseListImages(value);
  return parsed.filter(Boolean);
};

const parseStatus = (value) => {
  if (value === undefined || value === null) return undefined;
  return value === true || value === "true";
};

const normalizeImages = (images) =>
  images
    .filter((img) => img?.url)
    .map((img) => ({
      url: img.url,
      publicId: img.publicId || img.public_id,
    }));

export const getAllNews = async (req, res) => {
  const news = await News.find();

  if (news.length === 0) {
    return res.json({
      message: "Không có bài viết",
      news: [],
    });
  }

  return res.json({
    message: "Lấy tất cả bài viết thành công",
    news,
  });
};

export const toggleNewsStatus = async (req, res) => {
  const { id } = req.params;
  const news = await News.findById(id);

  if (!news) {
    return res.status(404).json({
      message: "Bài viết không tồn tại",
    });
  }

  news.status = !news.status;
  await news.save();

  return res.json({
    message: news.status ? "Đã công khai bài viết" : "Đã ẩn bài viết",
    news,
  });
};

export const getNewsById = async (req, res) => {
  const id = req.params.id;
  const news = await News.findById(id);

  if (!news) {
    return res.json({
      message: "Bài viết không tồn tại",
      news: null,
    });
  }

  return res.json({
    message: "Lấy thông tin bài biết thành công",
    news,
  });
};

export const createNews = async (req, res) => {
  const {
    title,
    summary,
    content,
    listImages,
    contentImages,
    status,
    orphanPublicIds,
    thumbnail,
  } = req.body;

  const parsedListImages = normalizeImages(
    parseListImages(contentImages ?? listImages)
  );
  const parsedStatus = parseStatus(status);
  const parsedOrphanIds = parsePublicIds(orphanPublicIds);

  if (!title || !summary || !content) {
    return res.status(400).json({
      message: "Vui lòng nhập đầy đủ dữ liệu",
    });
  }

  if (parsedOrphanIds.length > 0) {
    await deleteImages(parsedOrphanIds).catch(() => {});
  }

  let thumbnailData = null;
  const thumbFromBody = parseJsonField(thumbnail, thumbnail);

  if (thumbFromBody?.url) {
    thumbnailData = {
      url: thumbFromBody.url,
      publicId: thumbFromBody.publicId || thumbFromBody.public_id,
    };
  } else if (req.file?.buffer) {
    const { url, public_id } = await uploadImage(req.file.buffer, "news");
    thumbnailData = { url, publicId: public_id };
  }

  if (!thumbnailData?.url) {
    return res.status(400).json({
      message: "Vui lòng gửi ảnh thumbnail",
    });
  }

  const author = req.userId;

  const news = await News.create({title,
    summary,
    content,
    listImages: parsedListImages,
    status: parsedStatus ?? true,
    thumbnail: thumbnailData,
    author,
  });

  return res.status(201).json({
    message: "Tạo bài viết thành công",
    news,
  });
};

export const updateNewsById = async (req, res) => {
  const id = req.params.id;

  if (!id) {
    return res.json({
      message: "Id không tồn tại",
    });
  }

  const news = await News.findById(id);

  if (!news) {
    return res.status(404).json({
      message: "Bài viết không tồn tại",
    });
  }

  const {
    title,
    summary,
    content,
    listImages,
    contentImages,
    status,
    orphanPublicIds,
    thumbnail,
  } = req.body;

  const parsedListImages = normalizeImages(
    parseListImages(contentImages ?? listImages)
  );
  const parsedStatus = parseStatus(status);
  const parsedOrphanIds = parsePublicIds(orphanPublicIds);

  if (parsedOrphanIds.length > 0) {
    await deleteImages(parsedOrphanIds).catch(() => {});
  }

  const thumbFromBody = parseJsonField(thumbnail, thumbnail);

  if (thumbFromBody?.url) {
    if (
      news.thumbnail?.publicId &&
      news.thumbnail.publicId !== (thumbFromBody.publicId || thumbFromBody.public_id)
    ) {
      await deleteImage(news.thumbnail.publicId).catch(() => {});
    }
    news.thumbnail = {
      url: thumbFromBody.url,
      publicId: thumbFromBody.publicId || thumbFromBody.public_id,
    };
  } else if (req.file?.buffer) {
    const { url, public_id } = await uploadImage(req.file.buffer, "news");
    if (news.thumbnail?.publicId) {
      await deleteImage(news.thumbnail.publicId).catch(() => {});
    }
    news.thumbnail.url = url;
    news.thumbnail.publicId = public_id;
  } else if (thumbnail === null) {
    if (news.thumbnail?.publicId) {
      await deleteImage(news.thumbnail.publicId).catch(() => {});
    }
    news.thumbnail = undefined;
  }

  if (title !== undefined) news.title = title;
  if (summary !== undefined) news.summary = summary;
  if (content !== undefined) news.content = content;
  if (listImages !== undefined || contentImages !== undefined) {
    news.listImages = parsedListImages;
  }
  if (parsedStatus !== undefined) news.status = parsedStatus;

  await news.save();

  return res.json({
    message: "Cập nhật bài viết thành công",
    news,
  });
};

export const cleanupOrphanImages = async (req, res) => {
  const { publicIds } = req.body;

  if (!Array.isArray(publicIds) || publicIds.length === 0) {
    return res.json({
      message: "Không có ảnh cần xóa",
    });
  }

  await deleteImages(publicIds).catch(() => {});

  return res.json({
    message: "Xóa ảnh thừa thành công",
  });
};

export const uploadContentImage = async (req, res) => {
  if (!req.file?.buffer) {
    return res.status(400).json({
      message: "Vui lòng gửi file ảnh",
    });
  }

  const { url, public_id } = await uploadImage(req.file.buffer, "news/content");
  return res.status(201).json({
    message: "Upload ảnh thành công",
    data: {
      url,
      public_id,
      publicId: public_id,
    },
  });
};

export const deleteNews = async (req, res) => {
  const id = req.params.id;

  if (!id) {
    return res.json({
      message: "ID không tồn tại",
    });
  }

  const news = await News.findById(id);

  if (!news) {
    return res.status(404).json({
      message: "Bài viết không tồn tại",
    });
  }

  if (news.thumbnail?.publicId) {
    await deleteImage(news.thumbnail.publicId).catch(() => {});
  }

  const ids = [];
  news.listImages.forEach((item) => {
    if (item.publicId) ids.push(item.publicId);
  });

  if (ids.length > 0) {
    await deleteImages(ids).catch(() => {});
  }

  await news.deleteOne();

  return res.json({
    message: "Xóa bài viết thành công",
  });
};