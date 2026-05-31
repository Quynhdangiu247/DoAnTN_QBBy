import { Modal, Button, Spin, Typography, Space } from "antd";
import { Download } from "lucide-react";

const { Text, Title } = Typography;

function ModalQR({ open, onClose, qrData, loading }) {
  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = qrData.qrCodeUrl;
    link.download = `QR-Ban-${qrData.tableNumber}.png`;
    link.click();
  };

  return (
    <Modal
      title={`Mã QR — Bàn ${qrData?.tableNumber ?? ""}`}
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>Đóng</Button>,
        <Button
          key="download"
          type="primary"
          icon={<Download size={16} />}
          onClick={handleDownload}
          disabled={!qrData?.qrCodeUrl}
        >
          Tải xuống
        </Button>,
      ]}
      centered
      width={360}
    >
      {loading ? (
        <div style={{ textAlign: "center", padding: 40 }}>
          <Spin size="large" />
        </div>
      ) : qrData?.qrCodeUrl ? (
        <Space direction="vertical" align="center" style={{ width: "100%", paddingTop: 8 }}>
          <img
            src={qrData.qrCodeUrl}
            alt="QR Code"
            style={{ width: 240, height: 240, borderRadius: 8, border: "1px solid #f0f0f0" }}
          />
          <Title level={5} style={{ margin: "8px 0 0" }}>
            Bàn {qrData.tableNumber}
          </Title>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {qrData.menuUrl}
          </Text>
        </Space>
      ) : (
        <Text type="secondary">Không có dữ liệu QR.</Text>
      )}
    </Modal>
  );
}

export default ModalQR;
