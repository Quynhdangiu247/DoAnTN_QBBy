import axiosInstance from "../../lib/axiosInstance";

export const uploadServices = {
    uploadImage: async (file) => {
        const formData = new FormData();
        formData.append("file", file, file.name || "image.png");

        const response = await axiosInstance.post("/news/upload-image", formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            },
        });

        const data = response.data?.data;
        if (!data?.url) {
            throw new Error(response.data?.message || "Upload ảnh thất bại");
        }

        return {
            url: data.url,
            public_id: data.public_id || data.publicId,
            publicId: data.publicId || data.public_id,
        };
    },

    deleteImages: async (publicIds) => {
        if (!publicIds?.length) return;
        await axiosInstance.post("/news/cleanup-images", {
            publicIds
        });
    },
};