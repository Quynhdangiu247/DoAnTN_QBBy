import { useEffect } from "react";
import { Modal, Form, Input, Switch } from "antd";

function ModalCategory({ open, onClose, onSubmit, initialData, loading }) {
  const [form] = Form.useForm();
  const isEdit = !!initialData;

  useEffect(() => {
    if (open) {
      if (isEdit) {
        form.setFieldsValue({
          name: initialData.name,
          description: initialData.description,
          isActive: initialData.isActive,
        });
      } else {
        form.resetFields();
        form.setFieldsValue({ isActive: true });
      }
    }
  }, [open, initialData, isEdit, form]);

  const handleOk = () => {
    form.validateFields().then((values) => {
      onSubmit(values);
    });
  };

  return (
    <Modal
      title={isEdit ? "Cập nhật danh mục" : "Thêm danh mục mới"}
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
          label="Tên danh mục"
          name="name"
          rules={[{ required: true, message: "Vui lòng nhập tên danh mục" }]}
        >
          <Input placeholder="Nhập tên danh mục..." />
        </Form.Item>

        <Form.Item label="Mô tả" name="description">
          <Input.TextArea rows={3} placeholder="Nhập mô tả..." />
        </Form.Item>

        <Form.Item label="Trạng thái" name="isActive" valuePropName="checked">
          <Switch checkedChildren="Hoạt động" unCheckedChildren="Ngừng" />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default ModalCategory;
