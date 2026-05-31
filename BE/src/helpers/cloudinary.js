import { v2 as cloudinary } from "cloudinary";

// Upload 1 ảnh
export const uploadImage = (fileBuffer, folder = "products") => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder }, (error, result) => {
        if (error) return reject(error);

        if (!result || !result.secure_url || !result.public_id) {
          return reject(new Error("Cloudinary upload: missing url or public_id"));
        }

        resolve({
          url: result.secure_url,
          public_id: result.public_id,
        });
      })
      .end(fileBuffer);
  });
};

// Upload nhiều ảnh
export const uploadImages = async (files, folder = "products") => {
  const uploadPromises = files.map((file) =>
    uploadImage(file.buffer, folder)
  );

  return Promise.all(uploadPromises);
};

// Xóa 1 ảnh
export const deleteImage = async (public_id) => {
  return cloudinary.uploader.destroy(public_id);
};

// Xóa nhiều ảnh
export const deleteImages = async (public_ids) => {
  const deleteResults = await Promise.allSettled(
    public_ids.map((id) => deleteImage(id))
  );

  const succeeded = deleteResults.filter(
    (r) => r.status === "fulfilled"
  );

  const failed = deleteResults.filter(
    (r) => r.status === "rejected"
  );

  return {
    total: public_ids.length,
    deleted: succeeded.length,
    failed: failed.length,
    details: deleteResults,
  };
};