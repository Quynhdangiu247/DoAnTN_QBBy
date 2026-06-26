import { useState, useEffect } from "react";
import {
  PictureOutlined,
} from "@ant-design/icons";
import {
  Table,
  Typography,
  Button,
  Input,
  Image,
  Tag,
  Space,
  Popconfirm,
  message,
} from "antd";
import { Plus, Edit, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { newsServices } from "../../components/services/news.services";

const { Title, Text } = Typography;

function News() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const res = await newsServices.getAllNews();
      setNews(res.news || []);
    } catch {
      message.error("Lấy danh sách bài viết thất bại!");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const res = await newsServices.toggleNewsStatus(id);
      message.success(res.message);
      fetchNews();
    } catch {
      message.error("Cập nhật trạng thái thất bại!");
    }
  };

  const handleDelete = async (id) => {
    try {
      await newsServices.deleteNews(id);
      message.success("Xóa bài viết thành công!");
      fetchNews();
    } catch {
      message.error("Xóa bài viết thất bại!");
    }
  };

  const columns = [
    {
      title: "Tiêu đề bài viết",
      dataIndex: "title",
      align: "center",
      render: (text) => <strong style={{ color: "#1677ff" }}>{text}</strong>,
    },
    {
      title: "Hình ảnh",
      dataIndex: "thumbnail",
      align: "center",
      width: 200,
      render: (thumbnail) =>
        thumbnail?.url ? (
          <Image
            src={thumbnail.url}
            width={160}
            height={120}
            style={{ objectFit: "cover", borderRadius: 8 }}
          />
        ) : (
          <PictureOutlined style={{ fontSize: 18, color: "#ccc" }} />
        ),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      width: 160,
      align: "center",
      render: (status, record) => (
        <Button type="text" onClick={() => handleToggleStatus(record._id)}>
          <Tag color={status ? "green" : "red"}>
            {status ? "Công khai" : "Bản nháp"}
          </Tag>
        </Button>
      ),
    },
    {
      title: "Lượt xem",
      dataIndex: "viewCount",
      align: "center",
      render: (view) => view || 0,
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      align: "center",
      render: (date) =>
        date ? new Date(date).toLocaleDateString("vi-VN") : "-",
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
            onClick={() => navigate(`/news/edit/${record._id}`)}
          />
          <Popconfirm
            title="Xóa bài viết"
            description={`Bạn có chắc chắn muốn xóa "${record.title}"?`}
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

  const filteredNews = keyword
    ? news.filter((item) =>
        item.title?.toLowerCase().includes(keyword.toLowerCase())
      )
    : news;

  return (
    <div className="news-container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Title level={4} style={{ margin: 0 }}>
          Quản lý Bài viết
        </Title>
        <Space>
          <Input.Search
            placeholder="Tìm kiếm tiêu đề..."
            allowClear
            onChange={(e) => setKeyword(e.target.value)}
            style={{ width: 250 }}
          />
          <Button
            type="primary"
            icon={<Plus size={18} />}
            onClick={() => navigate("/news/create")}
          >
            Thêm mới
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={filteredNews}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 10 }}
        bordered
      />
    </div>
  );
}

export default News;
