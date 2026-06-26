import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Table, Space, Button, Input, Typography, Image, Tag, Popconfirm, Select } from "antd";
import { Plus, Edit, Trash2, Image as ImageIcon } from "lucide-react";
import { getAllProducts, deleteProduct, changeProductStatus } from "../../components/services/product.services";
import { useToast } from "../../hooks/useToast";

const { Title } = Typography;

function Products() {
  const navigate = useNavigate();
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [reload, setReload] = useState(false);

  useEffect(() => {
    const fetchApi = async () => {
      try {
        const response = await getAllProducts();
        setProducts(response.products ?? []);
      } catch {
        toast.error("Lỗi", "Không thể tải danh sách sản phẩm.");
      }
    };
    fetchApi();
  }, [reload]);

  const handleAdd = () => navigate("/products/create");

  const handleEdit = (record) => navigate(`/products/edit/${record._id}`);

  const handleDelete = async (id) => {
    try {
      const response = await deleteProduct(id);
      toast.success("Xóa thành công", response.message);
      setReload((prev) => !prev);
    } catch (error) {
      toast.error("Xóa thất bại", error?.response?.data?.message ?? "Đã xảy ra lỗi.");
    }
  };

  const handleChangeStatus = async (id, status) => {
    try {
      const response = await changeProductStatus(id, status);
      toast.success("Cập nhật thành công", response.message);
      setReload((prev) => !prev);
    } catch (error) {
      toast.error("Cập nhật thất bại", error?.response?.data?.message ?? "Đã xảy ra lỗi.");
    }
  };

  const columns = [
    {
      title: "Hình ảnh",
      dataIndex: ["images", "imageUrl"],
      key: "image",
      width: 200,
      align: "center",
      render: (imageUrl) =>
        imageUrl ? (
          <Image width={160} height={120} src={imageUrl} style={{ objectFit: "cover", borderRadius: 8 }} />
        ) : (
          <div style={{ width: 160, height: 120, background: "#f0f0f0", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ImageIcon size={28} color="#ccc" />
          </div>
        ),
    },
    {
      title: "Tên Sản phẩm",
      dataIndex: "name",
      key: "name",
      render: (text, record) => (
        <div>
          <strong style={{ color: "#1677ff" }}>{text}</strong>
          {record.isFeatured && <Tag color="gold" style={{ marginLeft: 8 }}>Nổi bật</Tag>}
          <div style={{ fontSize: 12, color: "#888", marginTop: 4 }}>
            Danh mục: {record.categoryId?.name ?? "—"}
          </div>
        </div>
      ),
    },
    {
      title: "Giá cơ bản",
      dataIndex: "basePrice",
      key: "basePrice",
      render: (price) => <span style={{ fontWeight: 500 }}>{formatPrice(price)}</span>
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status, record) => {
        return (
          <Select
            value={status} // default theo dữ liệu hiện tại
            style={{ width: 140 }}
            onChange={(value) => handleChangeStatus(record._id, value)}
            options={[
              { value: "active", label: "Đang bán" },
              { value: "out_of_stock", label: "Hết hàng" },
              { value: "hidden", label: "Đang ẩn" },
            ]}
          />
        );
      },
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
            title="Xóa sản phẩm"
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

  const filteredProducts = products.filter((item) =>
    item.name?.toLowerCase().includes(searchText.toLowerCase())
  );

  const formatPrice = (price) => {
    if (!price && price !== 0) return "-";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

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
          Quản lý Sản phẩm
        </Title>
        <Space>
          <Input.Search
            placeholder="Tìm kiếm tên sản phẩm..."
            allowClear
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          <Button type="primary" icon={<Plus size={18} />} onClick={handleAdd}>
            Thêm sản phẩm
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={filteredProducts}
        rowKey="_id"
        pagination={{ pageSize: 10 }}
        bordered
      />
    </div>
  );
}

export default Products;
