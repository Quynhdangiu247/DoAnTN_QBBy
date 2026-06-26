import axiosInstance from "../../lib/axiosInstance";

const mapListImages = (images = []) =>
  images.map((img) => ({
    url: img.url,
    publicId: img.publicId || img.public_id,
  }));

const mapThumbnail = (thumbnail) => {
  if (!thumbnail?.url) return null;
  return {
    url: thumbnail.url,
    publicId: thumbnail.publicId || thumbnail.public_id,
  };
};

export const newsServices = {
  getAllNews: async () => {
    const response = await axiosInstance.get("/news");
    return response.data;
  },

  getNewsById: async (id) => {
    const response = await axiosInstance.get(`/news/${id}`);
    const data = response.data;
    if (data.news) {
      data.news.contentImages = data.news.listImages || [];
    }
    return data;
  },

  createNews: async (payload) => {
    const response = await axiosInstance.post("/news/create", {
      title: payload.title,
      summary: payload.summary,
      content: payload.content,
      status: payload.status ?? true,
      thumbnail:
        payload.thumbnail === null
          ? null
          : mapThumbnail(payload.thumbnail),
      contentImages: mapListImages(payload.contentImages),
      orphanPublicIds: payload.orphanPublicIds || [],
    });
    return response.data;
  },

  updateNews: async (id, payload) => {
    const response = await axiosInstance.put(`/news/update/${id}`, {
      title: payload.title,
      summary: payload.summary,
      content: payload.content,
      status: payload.status ?? true,
      thumbnail:
        payload.thumbnail === null
          ? null
          : mapThumbnail(payload.thumbnail),
      contentImages: mapListImages(payload.contentImages),
      orphanPublicIds: payload.orphanPublicIds || [],
    });
    return response.data;
  },

  toggleNewsStatus: async (id) => {
    const response = await axiosInstance.patch(`/news/toggle-status/${id}`);
    return response.data;
  },

  deleteNews: async (id) => {
    const response = await axiosInstance.delete(`/news/delete/${id}`);
    return response.data;
  },
};
