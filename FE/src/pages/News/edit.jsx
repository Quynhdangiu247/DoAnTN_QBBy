import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
  Skeleton,
} from "antd";
import {
  ArrowLeftOutlined,
  SaveOutlined,
  FileTextOutlined,
  PictureOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import * as cheerio from "cheerio";
import TinnyMce from "../../components/UI/tinnyMce";
import { uploadServices } from "../../components/services/upload.services";
import { newsServices } from "../../components/services/news.services";

const { Title, Text } = Typography;
const { TextArea } = Input;

function EditNews() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [thumbFileList, setThumbFileList] = useState([]);
  const existingThumbRef = useRef(null);
  const existingContentImagesRef = useRef([]);

  const PENDING_KEY = `news_edit_pending_${id}`;
  const getPending = () => JSON.parse(localStorage.getItem(PENDING_KEY) || "[]");
  const addPending = (img) =>
    localStorage.setItem(PENDING_KEY, JSON.stringify([...getPending(), img]));
  const clearPending = () => localStorage.removeItem(PENDING_KEY);

  useEffect(() => {
    newsServices
      .getNewsById(id)
      .then((res) => {
        const n = res.news;
        form.setFieldsValue({
          title: n.title,
          summary: n.summary,
          content: n.content,
        });

        existingThumbRef.current = n.thumbnail || null;
        existingContentImagesRef.current = n.contentImages || n.listImages || [];

        if (n.thumbnail?.url) {
          setThumbFileList([
            {
              uid: "existing",
              name: "thumbnail",
              status: "done",
              url: n.thumbnail.url,
              thumbUrl: n.thumbnail.url,
            },
          ]);
        }

        const leftover = getPending();
        if (leftover.length > 0) {
          uploadServices
            .deleteImages(leftover.map((img) => img.public_id || img.publicId))
            .catch(console.error)
            .finally(() => clearPending());
        }
      })
      .catch(() => {
        message.error("Không thể tải bài viết");
        navigate("/news");
      })
      .finally(() => setPageLoading(false));
  }, [id, form, navigate]);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (getPending().length > 0) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [id]);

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
  }, [id]);

  const handleImageUploaded = useCallback((imgData) => {
    addPending(imgData);
  }, [id]);

  const onFinish = async (values) => {
    setLoading(true);
    const pending = getPending();

    const $ = cheerio.load(values.content || "");
    const usedUrls = new Set();
    $("img").each((_, el) => {
      const src = $(el).attr("src");
      if (src) usedUrls.add(src);
    });

    const usedPending = pending.filter((img) => usedUrls.has(img.url));
    const orphanPendingIds = pending
      .filter((img) => !usedUrls.has(img.url))
      .map((img) => img.public_id || img.publicId);

    const existingUsed = existingContentImagesRef.current.filter((img) =>
      usedUrls.has(img.url)
    );
    const removedExistingIds = existingContentImagesRef.current
      .filter((img) => !usedUrls.has(img.url))
      .map((img) => img.publicId || img.public_id)
      .filter(Boolean);

    const finalContentImages = [...existingUsed, ...usedPending];
    const orphanPublicIds = [
      ...new Set([...orphanPendingIds, ...removedExistingIds]),
    ];

    let finalThumbnail = existingThumbRef.current;
    const firstThumb = thumbFileList[0];

    if (!firstThumb) {
      message.error("Vui lòng giữ hoặc tải lên ảnh đại diện");
      setLoading(false);
      return;
    } else if (firstThumb.originFileObj) {
      try {
        finalThumbnail = await uploadServices.uploadImage(
          firstThumb.originFileObj
        );
      } catch {
        message.error("Upload ảnh đại diện thất bại, vui lòng thử lại.");
        setLoading(false);
        return;
      }
    }

    try {
      await newsServices.updateNews(id, {
        title: values.title,
        summary: values.summary,
        content: values.content,
        thumbnail: finalThumbnail,
        contentImages: finalContentImages,
        orphanPublicIds,
      });

      clearPending();
      message.success("Cập nhật bài viết thành công!");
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
        title: "Hủy chỉnh sửa?",
        content: `Có ${pending.length} ảnh mới bạn đã tải lên sẽ bị xóa.`,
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

  if (pageLoading) {
    return (
      <div style={{ padding: 24 }}>
        <Skeleton active paragraph={{ rows: 10 }} />
      </div>
    );
  }

  return (
    <div className="product-form-wrapper">
      <style>{`
        .product-form-wrapper { background-color: #f0f2f5; min-height: 100vh; padding: 24px; }
        .container { max-width: 1200px; margin: 0 auto; }
        .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .custom-card { margin-bottom: 24px; border-radius: 8px; }
        .thumb-remove-btn { position: absolute; top: 4px; right: 4px; z-index: 10; }
      `}</style>

      <div className="container">
        <div className="page-header">
          <div>
            <Title level={2}>Chỉnh Sửa Bài Viết</Title>
            <Text type="secondary">Cập nhật nội dung bài viết</Text>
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
            >
              Lưu thay đổi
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
                >
                  <Input size="large" />
                </Form.Item>

                <Form.Item
                  name="summary"
                  label="Tóm tắt ngắn"
                  rules={[{ required: true, message: "Vui lòng nhập tóm tắt" }]}
                >
                  <TextArea rows={4} showCount maxLength={300} />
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
                  .large-upload-edit .ant-upload.ant-upload-select,
                  .large-upload-edit .ant-upload-list-item-container {
                    width: 100% !important;
                    height: 200px !important;
                  }
                `}</style>
                <Upload
                  className="large-upload-edit"
                  listType="picture-card"
                  maxCount={1}
                  fileList={thumbFileList}
                  beforeUpload={() => false}
                  accept="image/*"
                  onChange={({ fileList }) => setThumbFileList(fileList)}
                  onRemove={() => {
                    setThumbFileList([]);
                    return false;
                  }}
                  itemRender={(originNode, file) => {
                    if (file.uid === "existing") {
                      return (
                        <div
                          style={{ position: "relative", display: "inline-block", width: "100%" }}
                        >
                          <img
                            src={file.url}
                            alt="thumbnail"
                            style={{
                              width: "100%",
                              height: 200,
                              objectFit: "cover",
                              borderRadius: 8,
                              border: "1px solid #d9d9d9",
                            }}
                          />
                          <Button
                            className="thumb-remove-btn"
                            size="small"
                            danger
                            icon={<DeleteOutlined />}
                            onClick={() => setThumbFileList([])}
                          />
                        </div>
                      );
                    }
                    return originNode;
                  }}
                >
                  {thumbFileList.length === 0 && (
                    <div>
                      <PictureOutlined />
                      <div style={{ marginTop: 8 }}>Tải ảnh mới</div>
                    </div>
                  )}
                </Upload>

                <Text type="secondary" style={{ fontSize: 12 }}>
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
                  rules={[{ required: true, message: "Vui lòng nhập nội dung" }]}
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

export default EditNews;
