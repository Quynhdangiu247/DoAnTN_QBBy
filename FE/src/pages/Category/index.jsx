import { useEffect, useState } from "react";
import {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  changeStatusCategory,
} from "../../components/services/category.services";
import { Table, Tag, Space, Button, Popconfirm, Input, Typography } from "antd";
import { Edit, Trash2, Plus } from "lucide-react";
import { useToast } from "../../hooks/useToast";
import ModalCategory from "./modelCategory.jsx";
import "./category.css";

const { Title } = Typography;

function Category() {
  const toast = useToast();
  const [dataCategory, setDataCategory] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [reload, setReload] = useState(false);

  useEffect(() => {
    const fetchApi = async () => {
      try {
        const response = await getAllCategories();
        setDataCategory(response.categories);
      } catch {
        toast.error("Lỗi", "Không thể tải danh sách danh mục.");
      }
    };
    fetchApi();
  }, [reload]);

  const handleAdd = () => {
    setSelectedCategory(null);
    setModalOpen(true);
  };

  const handleEdit = (record) => {
    setSelectedCategory(record);
    setModalOpen(true);
    //console.log(record)
  };

  const handleDelete = async (id) => {
    try {
      const response = await deleteCategory(id);
      toast.success("Xóa thành công", response.message);
      setReload((prev) => !prev);
    } catch (error) {
      toast.error("Xóa thất bại", error?.response?.data?.message ?? "Đã xảy ra lỗi.");
    }
  };

  const handleChangeStatus = async (id) => {
    try {
      console.log(id);
      const response = await changeStatusCategory(id);
      toast.success("Cập nhật thành công", response.message);
      setReload((prev) => !prev);
    } catch (error) {
      toast.error("Cập nhật thất bại", error?.response?.data?.message ?? "Đã xảy ra lỗi.");
    }

  };

  const handleModalSubmit = async (values) => {
    setModalLoading(true);
    try {
      if (selectedCategory) {
        const response = await updateCategory(selectedCategory._id, values);
        toast.success("Cập nhật thành công", response.message);
      } else {
        const response = await createCategory(values);
        toast.success("Thêm thành công", response.message);
      }
      setModalOpen(false);
      setSelectedCategory(null);
      setReload((prev) => !prev);
    } catch (error) {
      toast.error(
        selectedCategory ? "Cập nhật thất bại" : "Thêm thất bại",
        error?.response?.data?.message ?? "Đã xảy ra lỗi."
      );
    } finally {
      setModalLoading(false);
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedCategory(null);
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
      title: "Tên danh mục",
      dataIndex: "name",
      key: "name",
      width: 200,
      render: (text) => <strong style={{ color: "#1677ff" }}>{text}</strong>,
    },
    {
      title: "Mô tả",
      dataIndex: "description",
      key: "description",
    },
    {
      title: "Trạng thái",
      dataIndex: "isActive",
      key: "isActive",
      width: 160,
      render: (isActive, record) => (
        <Button type="text" onClick={() => handleChangeStatus(record._id)}>
          <Tag color={isActive ? "green" : "red"}>
            {isActive ? "Đang hoạt động" : "Ngừng hoạt động"}
          </Tag>
        </Button>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 140,
      render: (createdAt) =>
        createdAt ? new Date(createdAt).toLocaleDateString("vi-VN") : "-",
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
            title="Xóa danh mục"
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

  const filteredCategories = dataCategory.filter(
    (item) =>
      item.name.toLowerCase().includes(searchText.toLowerCase()) ||
      (item.description ?? "").toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <div className="category-container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Title level={4} style={{ margin: 0 }}>
          Quản lý Danh mục
        </Title>
        <Space>
          <Input.Search
            placeholder="Tìm kiếm tên, mô tả..."
            allowClear
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          <Button type="primary" icon={<Plus size={18} />} onClick={handleAdd}>
            Thêm danh mục
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={filteredCategories}
        rowKey="_id"
        pagination={{ pageSize: 10 }}
        bordered
      />

      <ModalCategory
        open={modalOpen}
        onClose={handleModalClose}
        onSubmit={handleModalSubmit}
        initialData={selectedCategory}
        loading={modalLoading}
      />
    </div>
  );
}

export default Category;
