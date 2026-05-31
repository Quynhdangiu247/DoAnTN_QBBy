import { useEffect } from "react";
import { Modal, Form, Input, InputNumber } from "antd";

function ModalAddTable({ open, onClose, onSubmit, loading }) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) form.resetFields();
  }, [open, form]);

  const handleOk = () => {
    form.validateFields().then((values) => onSubmit(values));
  };

  return (
    <Modal
      title="Thêm bàn mới"
      open={open}
      onOk={handleOk}
      onCancel={onClose}
      okText="Thêm"
      cancelText="Hủy"
      confirmLoading={loading}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
        <Form.Item
          name="tableNumber"
          label="Số / Tên bàn"
          rules={[{ required: true, message: "Vui lòng nhập số bàn!" }]}
        >
          <Input placeholder="VD: B01, A02, Bàn VIP..." />
        </Form.Item>

        <Form.Item name="capacity" label="Sức chứa (người)" initialValue={4}>
          <InputNumber min={1} max={50} style={{ width: "100%" }} />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default ModalAddTable;
