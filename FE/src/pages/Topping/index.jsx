import { Table, Tag, Space, Button, Popconfirm, Input, Typography, Image } from "antd";
import { Edit, Trash2, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import {
  getAllToppings,
  createTopping,
  updateTopping,
  deleteTopping,
  changeStockTopping,
} from "../../components/services/topping.services";
import { useToast } from "../../hooks/useToast";
import ModalTopping from "./modalTopping";

const { Title } = Typography;

function Topping() {
  const toast = useToast();
  const [dataTopping, setDataTopping] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [reload, setReload] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTopping, setSelectedTopping] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    const fetchApi = async () => {
      try {
        const response = await getAllToppings();
        setDataTopping(response.topping ?? []);
      } catch {
        toast.error("Lỗi", "Không thể tải danh sách topping.");
      }
    };
    fetchApi();
  }, [reload]);

  const handleAdd = () => {
    setSelectedTopping(null);
    setModalOpen(true);
  };

  const handleEdit = (record) => {
    setSelectedTopping(record);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      const response = await deleteTopping(id);
      toast.success("Xóa thành công", response.message);
      setReload((prev) => !prev);
    } catch (error) {
      toast.error("Xóa thất bại", error?.response?.data?.message ?? "Đã xảy ra lỗi.");
    }
  };

  const handleChangeStock = async (id) => {
    try {
      const response = await changeStockTopping(id);
      toast.success("Cập nhật thành công", response.message);
      setReload((prev) => !prev);
    } catch (error) {
      toast.error("Cập nhật thất bại", error?.response?.data?.message ?? "Đã xảy ra lỗi.");
    }
  };

  const handleModalSubmit = async (formData) => {
    setModalLoading(true);
    try {
      if (selectedTopping) {
        const response = await updateTopping(selectedTopping._id, formData);
        toast.success("Cập nhật thành công", response.message);
      } else {
        const response = await createTopping(formData);
        toast.success("Thêm thành công", response.message);
      }
      setModalOpen(false);
      setSelectedTopping(null);
      setReload((prev) => !prev);
    } catch (error) {
      toast.error(
        selectedTopping ? "Cập nhật thất bại" : "Thêm thất bại",
        error?.response?.data?.message ?? "Đã xảy ra lỗi."
      );
    } finally {
      setModalLoading(false);
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedTopping(null);
  };

  const columns = [
    {
      title: "STT",
      key: "index",
      width: 60,
      align: "center",
      render: (_text, _record, index) => index + 1,
    },
    {
      title: "Hình ảnh",
      dataIndex: "imageUrl",
      key: "imageUrl",
      width: 200,
      align: "center",
      render: (imageUrl) =>
        imageUrl ? (
          <Image
            width={160}
            height={120}
            src={imageUrl}
            style={{ objectFit: "cover", borderRadius: 8 }}
          />
        ) : (
          <div
            style={{
              width: 160,
              height: 120,
              background: "#f0f0f0",
              borderRadius: 8,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#999",
              fontSize: 10,
            }}
          >
            Trống
          </div>
        ),
    },
    {
      title: "Tên Topping",
      dataIndex: "name",
      key: "name",
      render: (text) => <strong style={{ color: "#1677ff" }}>{text}</strong>,
    },
    {
      title: "Giá",
      dataIndex: "price",
      key: "price",
      render: (price) => (
        <span style={{ fontWeight: 500 }}>
          {price
            ? new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(price)
            : "-"}
        </span>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "isOutofStock",
      key: "isOutofStock",
      width: 150,
      render: (isOutofStock, record) => (
        <Button type="text" onClick={() => handleChangeStock(record._id)}>
          <Tag color={isOutofStock ? "error" : "success"}>
            {isOutofStock ? "Hết hàng" : "Còn hàng"}
          </Tag>
        </Button>
      ),
    },
    {
      title: "Thao tác",
      key: "action",
      width: 120,
      align: "center",
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="text"
            icon={<Edit size={18} style={{ color: "#faad14" }} />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Xóa Topping"
            description={`Bạn có chắc chắn muốn xóa "${record.name}"?`}
            onConfirm={() => handleDelete(record._id)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
            placement="left"
          >
            <Button type="text" danger icon={<Trash2 size={18} />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const filteredToppings = dataTopping.filter((item) =>
    item.name?.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <div className="topping-container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Title level={4} style={{ margin: 0 }}>
          Quản lý Topping
        </Title>
        <Space>
          <Input.Search
            placeholder="Tìm kiếm tên topping..."
            allowClear
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          <Button type="primary" icon={<Plus size={18} />} onClick={handleAdd}>
            Thêm topping
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={filteredToppings}
        rowKey="_id"
        pagination={{ pageSize: 10 }}
        bordered
      />

      <ModalTopping
        open={modalOpen}
        onClose={handleModalClose}
        onSubmit={handleModalSubmit}
        initialData={selectedTopping}
        loading={modalLoading}
      />
    </div>
  );
}

export default Topping;
