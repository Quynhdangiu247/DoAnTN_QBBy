import { useEffect, useState } from "react";
import { Modal, Form, Input, InputNumber, Upload, Image, Space } from "antd";
import { Plus } from "lucide-react";

function ModalTopping({ open, onClose, onSubmit, initialData, loading }) {
  const [form] = Form.useForm();
  const isEdit = !!initialData;

  // Quản lý file ảnh riêng (không qua Form vì cần File object để gửi FormData)
  const [fileList, setFileList] = useState([]);

  useEffect(() => {
    if (open) {
      if (isEdit) {
        form.setFieldsValue({
          name: initialData.name,
          price: initialData.price,
        });
        // Hiển thị ảnh hiện tại nếu có
        if (initialData.imageUrl) {
          setFileList([
            {
              uid: "-1",
              name: "image",
              status: "done",
              url: initialData.imageUrl,
            },
          ]);
        } else {
          setFileList([]);
        }
      } else {
        form.resetFields();
        setFileList([]);
      }
    }
  }, [open, initialData, isEdit, form]);

  const handleOk = () => {
    form.validateFields().then((values) => {
      // BE yêu cầu multipart/form-data: bắt buộc có ảnh khi tạo mới
      const newFile = fileList.find((f) => f.originFileObj);

      if (!isEdit && !newFile) {
        form.setFields([
          {
            name: "uploadImage",
            errors: ["Vui lòng tải lên hình ảnh topping!"],
          },
        ]);
        return;
      }

      const formData = new FormData();
      formData.append("name", values.name.trim());
      formData.append("price", values.price);
      if (newFile) {
        formData.append("image", newFile.originFileObj);
      }

      onSubmit(formData);
    });
  };

  const handleUploadChange = ({ fileList: newFileList }) => {
    setFileList(newFileList);
  };

  return (
    <Modal
      title={isEdit ? "Cập nhật Topping" : "Thêm Topping mới"}
      open={open}
      onOk={handleOk}
      onCancel={onClose}
      okText={isEdit ? "Cập nhật" : "Thêm"}
      cancelText="Hủy"
      confirmLoading={loading}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
        <Form.Item
          name="name"
          label="Tên Topping"
          rules={[
            { required: true, message: "Vui lòng nhập tên topping!" },
            { whitespace: true, message: "Không được chỉ chứa khoảng trắng!" },
          ]}
        >
          <Input placeholder="Nhập tên topping (vd: Trân châu đen)" />
        </Form.Item>

        <Form.Item
  name="price"
  label="Giá Topping"
  rules={[
    { required: true, message: "Vui lòng nhập giá!" },
    { type: "number", min: 0, message: "Giá không được nhỏ hơn 0!" },
  ]}
>
  <InputNumber 
    style={{ width: "100%" }} 
    addonAfter="VNĐ" 
  />
</Form.Item>

        <Form.Item name="uploadImage" label="Hình ảnh Topping">
          <style>{`
            .large-upload-topping .ant-upload.ant-upload-select,
            .large-upload-topping .ant-upload-list-item-container {
              width: 100% !important;
              height: 160px !important;
            }
          `}</style>
          {/* Hiển thị ảnh hiện tại khi edit và chưa chọn ảnh mới */}
          {isEdit && initialData?.imageUrl && fileList.every((f) => !f.originFileObj) && (
            <div style={{ marginBottom: 8 }}>
              <Image
                width="100%"
                height={160}
                src={initialData.imageUrl}
                style={{ objectFit: "cover", borderRadius: 8 }}
              />
              <div style={{ fontSize: 12, color: "#999", marginTop: 4 }}>
                Ảnh hiện tại — tải ảnh mới để thay thế
              </div>
            </div>
          )}
          <Upload
            className="large-upload-topping"
            listType="picture-card"
            maxCount={1}
            fileList={fileList.filter((f) => f.originFileObj)}
            beforeUpload={() => false}
            accept="image/*"
            onChange={handleUploadChange}
          >
            {fileList.filter((f) => f.originFileObj).length === 0 && (
              <div>
                <Plus size={20} style={{ color: "#999" }} />
                <div style={{ marginTop: 8, color: "#999", fontSize: 12 }}>
                  Tải ảnh lên
                </div>
              </div>
            )}
          </Upload>
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default ModalTopping;
