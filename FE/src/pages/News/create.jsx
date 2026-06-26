import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Form,
  Input,
  Button,
  Upload,
  Card,
  Row,
  Col,
  Typography,
  Space,
  message,
  Modal,
} from "antd";
import {
  PlusOutlined,
  ArrowLeftOutlined,
  SaveOutlined,
  FileTextOutlined,
  PictureOutlined,
} from "@ant-design/icons";
import * as cheerio from "cheerio";
import TinnyMce from "../../components/UI/tinnyMce";
import { uploadServices } from "../../components/services/upload.services";
import { newsServices } from "../../components/services/news.services";

const { Title, Text } = Typography;
const { TextArea } = Input;

const PENDING_KEY = "news_create_pending_images";

const getPending = () => JSON.parse(localStorage.getItem(PENDING_KEY) || "[]");
const addPending = (img) =>
  localStorage.setItem(PENDING_KEY, JSON.stringify([...getPending(), img]));
const clearPending = () => localStorage.removeItem(PENDING_KEY);

function CreateNews() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const leftover = getPending();
    if (leftover.length > 0) {
      uploadServices
        .deleteImages(leftover.map((img) => img.public_id || img.publicId))
        .catch(console.error)
        .finally(() => clearPending());
    }
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (getPending().length > 0) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  useEffect(() => {
    return () => {
      const pending = getPending();
      if (pending.length > 0) {
        uploadServices
          .deleteImages(pending.map((img) => img.public_id || img.publicId))
          .catch(console.error);
        clearPending();
      }
    };
  }, []);

  const handleImageUploaded = useCallback((imgData) => {
    addPending(imgData);
  }, []);

  const onFinish = async (values) => {
    setLoading(true);

    const pending = getPending();
    const $ = cheerio.load(values.content || "");
    const usedUrls = new Set();
    $("img").each((_, el) => {
      const src = $(el).attr("src");
      if (src) usedUrls.add(src);
    });

    const usedImages = pending.filter((img) => usedUrls.has(img.url));
    const orphanIds = pending
      .filter((img) => !usedUrls.has(img.url))
      .map((img) => img.public_id || img.publicId);

    try {
      const thumbFile = values.thumbnail?.[0]?.originFileObj;
      if (!thumbFile) {
        message.error("Vui lòng tải lên ảnh đại diện");
        setLoading(false);
        return;
      }

      const thumbnail = await uploadServices.uploadImage(thumbFile);

      await newsServices.createNews({
        title: values.title,
        summary: values.summary,
        content: values.content,
        thumbnail,
        contentImages: usedImages,
        orphanPublicIds: orphanIds,
      });

      clearPending();
      message.success("Đăng bài viết thành công!");
      navigate("/news");
    } catch (error) {
      console.error(error);
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Có lỗi xảy ra, vui lòng thử lại."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    const pending = getPending();
    if (pending.length > 0) {
      Modal.confirm({
        title: "Hủy tạo bài viết?",
        content: `Có ${pending.length} ảnh bạn đã tải lên sẽ bị xóa khỏi hệ thống.`,
        okText: "Xác nhận hủy",
        cancelText: "Tiếp tục chỉnh sửa",
        okButtonProps: { danger: true },
        onOk: async () => {
          await uploadServices.deleteImages(
            pending.map((img) => img.public_id || img.publicId)
          );
          clearPending();
          navigate(-1);
        },
      });
    } else {
      navigate(-1);
    }
  };

  const uploadButton = (
    <div>
      <PlusOutlined />
      <div style={{ marginTop: 8 }}>Tải ảnh</div>
    </div>
  );

  return (
    <div className="product-form-wrapper">
      <style>{`
        .product-form-wrapper { background-color: #f0f2f5; min-height: 100vh; padding: 24px; }
        .container { max-width: 1200px; margin: 0 auto; }
        .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .custom-card { margin-bottom: 24px; border-radius: 8px; }
        .btn-save { background-color: #1890ff; }
      `}</style>

      <div className="container">
        <div className="page-header">
          <div>
            <Title level={2}>Thêm Bài Viết Mới</Title>
            <Text type="secondary">
              Tạo nội dung mới cho Blog hoặc Tin tức hệ thống
            </Text>
          </div>
          <Space>
            <Button icon={<ArrowLeftOutlined />} onClick={handleCancel}>
              Quay lại
            </Button>
            <Button
              type="primary"
              icon={<SaveOutlined />}
              loading={loading}
              onClick={() => form.submit()}
              className="btn-save"
            >
              Đăng bài viết
            </Button>
          </Space>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          requiredMark="optional"
        >
          <Row gutter={24}>
            <Col xs={24} lg={16}>
              <Card
                title={
                  <>
                    <FileTextOutlined /> Thông tin bài viết
                  </>
                }
                className="custom-card"
              >
                <Form.Item
                  name="title"
                  label="Tiêu đề bài viết"
                  rules={[{ required: true, message: "Vui lòng nhập tiêu đề" }]}
                  required={true}
                >
                  <Input
                    placeholder="Tiêu đề bài viết"
                    size="large"
                    required
                  />
                </Form.Item>

                <Form.Item
                  name="summary"
                  label="Tóm tắt ngắn"
                  rules={[{ required: true, message: "Vui lòng nhập tóm tắt" }]}
                >
                  <TextArea
                    rows={4}
                    showCount
                    maxLength={300}
                    placeholder="Mô tả ngắn gọn về bài viết..."
                  />
                </Form.Item>
              </Card>
            </Col>

            <Col xs={24} lg={8}>
              <Card
                title={
                  <>
                    <PictureOutlined /> Ảnh đại diện
                  </>
                }
                className="custom-card"
              >
                <style>{`
                  .large-upload .ant-upload.ant-upload-select,
                  .large-upload .ant-upload-list-item-container {
                    width: 100% !important;
                    height: 200px !important;
                  }
                `}</style>
                <Form.Item
                  name="thumbnail"
                  valuePropName="fileList"
                  getValueFromEvent={(e) =>
                    Array.isArray(e) ? e : e?.fileList
                  }
                  rules={[
                    { required: true, message: "Vui lòng tải ảnh đại diện" },
                  ]}
                >
                  <Upload
                    className="large-upload"
                    listType="picture-card"
                    maxCount={1}
                    beforeUpload={() => false}
                    accept="image/*"
                  >
                    {uploadButton}
                  </Upload>
                </Form.Item>

                <Text type="secondary" style={{ fontSize: "12px" }}>
                  * Nên chọn ảnh tỉ lệ 16:9 để hiển thị đẹp nhất.
                </Text>
              </Card>
            </Col>
          </Row>

          <Row>
            <Col span={24}>
              <Card
                title={
                  <>
                    <FileTextOutlined /> Nội dung chi tiết
                  </>
                }
                className="custom-card"
              >
                <Form.Item
                  name="content"
                  rules={[
                    { required: true, message: "Vui lòng nhập nội dung" },
                  ]}
                >
                  <TinnyMce onImageUploaded={handleImageUploaded} />
                </Form.Item>
              </Card>
            </Col>
          </Row>
        </Form>
      </div>
    </div>
  );
}

export default CreateNews;
