import { Editor } from "@tinymce/tinymce-react";
import { uploadServices } from "../services/upload.services";

function TinnyMce({ value, onChange, onImageUploaded }) {
  const handleImageUpload = async (blobInfo) => {
    const blob = blobInfo.blob();
    const file = new File([blob], blobInfo.filename(), {
      type: blob.type || "image/png",
    });

    const uploaded = await uploadServices.uploadImage(file);
    if (!uploaded?.url) throw new Error("Upload ảnh thất bại");

    onImageUploaded?.(uploaded);
    return uploaded.url;
  };

  return (
    <Editor
      tinymceScriptSrc="/js/tinymce/tinymce.min.js"
      value={value}
      onEditorChange={onChange}
      init={{
        height: 500,
        license_key: "gpl",
        language: "vi",
        language_url: "/js/tinymce/langs/vi.js",
        plugins:
          "anchor autolink charmap codesample emoticons image link lists media searchreplace table visualblocks wordcount",
        toolbar:
          "undo redo | blocks | bold italic underline | link image media | align | bullist numlist | removeformat",
        automatic_uploads: true,
        images_upload_handler: handleImageUpload,
      }}
    />
  );
}

export default TinnyMce;
