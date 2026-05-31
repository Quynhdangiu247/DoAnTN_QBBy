import { useEffect, useState } from "react";
import { Table, Space, Button, Input, Typography, Tag, Popconfirm, Select } from "antd";
import { Plus, Trash2, QrCode } from "lucide-react";
import {
  getAllTables,
  createTable,
  deleteTable,
  changeTableStatus,
  toggleActiveTable,
  getTableQR,
} from "../../components/services/table.services";
import { useToast } from "../../hooks/useToast";
import ModalAddTable from "./ModalAddTable";
import ModalQR from "./ModalQR";

const { Title } = Typography;

const STATUS_CONFIG = {
  available: { color: "success", text: "Trống" },
  occupied:  { color: "error",   text: "Đang phục vụ" },
  reserved:  { color: "warning", text: "Đã đặt trước" },
};

function Tables() {
  const toast = useToast();
  const [dataTables, setDataTables] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [reload, setReload] = useState(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addLoading, setAddLoading] = useState(false);

  const [qrModal, setQrModal] = useState({ open: false, data: null, loading: false });

  useEffect(() => {
    const fetchApi = async () => {
      try {
        const response = await getAllTables();
        setDataTables(response.tables ?? []);
      } catch {
        toast.error("Lỗi", "Không thể tải danh sách bàn.");
      }
    };
    fetchApi();
  }, [reload]);

  // ─── Thêm bàn ───────────────────────────────────────────────────────────────
  const handleAdd = async (values) => {
    setAddLoading(true);
    try {
      const response = await createTable(values);
      toast.success("Thêm thành công", response.message);
      setAddModalOpen(false);
      setReload((p) => !p);
    } catch (error) {
      toast.error("Thêm thất bại", error?.response?.data?.message ?? "Đã xảy ra lỗi.");
    } finally {
      setAddLoading(false);
    }
  };

  // ─── Xóa bàn ────────────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    try {
      const response = await deleteTable(id);
      toast.success("Xóa thành công", response.message);
      setReload((p) => !p);
    } catch (error) {
      toast.error("Xóa thất bại", error?.response?.data?.message ?? "Đã xảy ra lỗi.");
    }
  };

  // ─── Đổi trạng thái bàn ─────────────────────────────────────────────────────
  const handleChangeStatus = async (id, status) => {
    try {
      const response = await changeTableStatus(id, status);
      toast.success("Cập nhật thành công", response.message);
      setReload((p) => !p);
    } catch (error) {
      toast.error("Cập nhật thất bại", error?.response?.data?.message ?? "Đã xảy ra lỗi.");
    }
  };

  // ─── Bật/tắt hoạt động ──────────────────────────────────────────────────────
  const handleToggleActive = async (id) => {
    try {
      const response = await toggleActiveTable(id);
      toast.success("Cập nhật thành công", response.message);
      setReload((p) => !p);
    } catch (error) {
      toast.error("Cập nhật thất bại", error?.response?.data?.message ?? "Đã xảy ra lỗi.");
    }
  };

  // ─── Xem QR ─────────────────────────────────────────────────────────────────
  const handleViewQR = async (record) => {
    setQrModal({ open: true, data: null, loading: true });
    try {
      const response = await getTableQR(record._id);
      setQrModal({ open: true, data: response, loading: false });
    } catch (error) {
      toast.error("Lỗi", error?.response?.data?.message ?? "Không thể lấy QR.");
      setQrModal({ open: false, data: null, loading: false });
    }
  };

  // ─── Columns ─────────────────────────────────────────────────────────────────
  const columns = [
    {
      title: "STT",
      key: "index",
      width: 60,
      align: "center",
      render: (_t, _r, index) => index + 1,
    },
    {
      title: "Số Bàn",
      dataIndex: "tableNumber",
      key: "tableNumber",
      render: (text) => <strong style={{ color: "#1677ff", fontSize: 15 }}>{text}</strong>,
    },
    {
      title: "Sức chứa",
      dataIndex: "capacity",
      key: "capacity",
      align: "center",
      width: 180,
      render: (capacity) => `${capacity} người`,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      align: "center",
      width: 180,
      render: (status, record) => (
        <Select
          value={status}
          style={{ width: 160 }}
          onChange={(val) => handleChangeStatus(record._id, val)}
          options={[
            { value: "available", label: "Trống" },
            { value: "occupied",  label: "Đang phục vụ" },
            { value: "reserved",  label: "Đã đặt trước" },
          ]}
          optionRender={(opt) => {
            const cfg = STATUS_CONFIG[opt.value];
            return <Tag color={cfg.color}>{cfg.text}</Tag>;
          }}
          labelRender={({ value }) => {
            const cfg = STATUS_CONFIG[value] ?? STATUS_CONFIG.available;
            return <Tag color={cfg.color} style={{ margin: 0 }}>{cfg.text}</Tag>;
          }}
        />
      ),
    },
    {
      title: "Hoạt động",
      dataIndex: "isActive",
      key: "isActive",
      align: "center",
      width: 180,
      render: (isActive, record) => (
        <Button
          type="text"
          onClick={() => handleToggleActive(record._id)}
        >
          <Tag color={isActive ? "blue" : "default"}>
            {isActive ? "Đang sử dụng" : "Bảo trì / Đóng"}
          </Tag>
        </Button>
      ),
    },
    {
      title: "Mã QR",
      key: "qr",
      align: "center",
      width: 180,
      render: (_, record) => (
        <Button
          type="dashed"
          icon={<QrCode size={15} />}
          onClick={() => handleViewQR(record)}
          size="small"
        >
          Xem / In
        </Button>
      ),
    },
    {
      title: "Thao tác",
      key: "action",
      align: "center",
      width: 180,
      render: (_, record) => (
        <Space size="middle">
          <Popconfirm
            title="Xóa Bàn"
            description={`Bạn có chắc chắn muốn xóa "${record.tableNumber}"?`}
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

  const filteredTables = dataTables.filter((item) =>
    item.tableNumber?.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <div className="tables-container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Title level={4} style={{ margin: 0 }}>
          Quản lý Bàn
        </Title>
        <Space>
          <Input.Search
            placeholder="Tìm kiếm tên bàn..."
            allowClear
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          <Button
            type="primary"
            icon={<Plus size={18} />}
            onClick={() => setAddModalOpen(true)}
          >
            Thêm bàn
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={filteredTables}
        rowKey="_id"
        pagination={{ pageSize: 10 }}
        bordered
      />

      <ModalAddTable
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSubmit={handleAdd}
        loading={addLoading}
      />

      <ModalQR
        open={qrModal.open}
        onClose={() => setQrModal({ open: false, data: null, loading: false })}
        qrData={qrModal.data}
        loading={qrModal.loading}
      />
    </div>
  );
}

export default Tables;
