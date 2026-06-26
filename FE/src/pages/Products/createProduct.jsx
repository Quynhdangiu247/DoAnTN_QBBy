import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Button, Card, Checkbox, Col, Divider, Form, Input,
  InputNumber, Row, Select, Space, Switch, Typography, Upload, Image,
} from "antd";
import { ArrowLeft, Save, Plus } from "lucide-react";
import { createProduct, updateProduct, getProductById } from "../../components/services/product.services";
import { getAllCategories } from "../../components/services/category.services";
import { getAllToppings } from "../../components/services/topping.services";
import { useToast } from "../../hooks/useToast";

const { Title, Text } = Typography;
const { TextArea } = Input;

const DEFAULT_VARIANTS = [
  { size: "S", priceAdjustment: 0, isAvailable: true },
  { size: "M", priceAdjustment: 5000, isAvailable: true },
  { size: "L", priceAdjustment: 10000, isAvailable: true },
];

// Parser đảm bảo luôn trả về Number (tránh gửi string lên BE)
const parseNumber = (value) => Number(value?.replace(/,/g, "")) || 0;
const formatNumber = (value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

function CreateProduct() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const toast = useToast();
  const [form] = Form.useForm();

  const [categories, setCategories] = useState([]);
  const [toppings, setToppings] = useState([]);
  const [fileList, setFileList] = useState([]);
  const [currentImageUrl, setCurrentImageUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(isEdit);

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const [catRes, topRes] = await Promise.all([
          getAllCategories(),
          getAllToppings(),
        ]);
        setCategories(
          (catRes.categories ?? []).map((c) => ({ value: c._id, label: c.name }))
        );
        setToppings(
          (topRes.topping ?? []).map((t) => ({
            value: t._id,
            label: `${t.name} — ${new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(t.price)}`,
          }))
        );
      } catch {
        toast.error("Lỗi", "Không thể tải danh mục / topping.");
      }
    };
    fetchMeta();
  }, []);

  useEffect(() => {
    if (!isEdit) {
      form.setFieldsValue({ variants: DEFAULT_VARIANTS });
      return;
    }
    const fetchProduct = async () => {
      try {
        const response = await getProductById(id);
        const p = response.product;
        form.setFieldsValue({
          name: p.name,
          description: p.description,
          basePrice: p.basePrice,
          categoryId: p.categoryId?._id ?? p.categoryId,
          allowedToppingIds: (p.allowedToppingIds ?? []).map((t) => t._id ?? t),
          status: p.status,
          isFeatured: p.isFeatured,
          variants: p.variants?.length ? p.variants : DEFAULT_VARIANTS,
          customizationFlags: p.customizationFlags,
        });
        if (p.images?.imageUrl) setCurrentImageUrl(p.images.imageUrl);
      } catch {
        toast.error("Lỗi", "Không thể tải thông tin sản phẩm.");
        navigate("/products");
      } finally {
        setPageLoading(false);
      }
    };
    fetchProduct();
  }, [id, isEdit]);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const newFile = fileList.find((f) => f.originFileObj);

      if (!isEdit && !newFile) {
        toast.error("Thiếu ảnh", "Vui lòng tải lên hình ảnh sản phẩm!");
        return;
      }

      setLoading(true);
      const formData = new FormData();
      formData.append("name", values.name.trim());
      formData.append("description", values.description ?? "");
      // Đảm bảo gửi số, không phải string
      formData.append("basePrice", Number(values.basePrice));
      formData.append("categoryId", values.categoryId);
      formData.append("status", values.status ?? "active");
      formData.append("isFeatured", values.isFeatured ?? false);

      // Chuẩn hóa variants: priceAdjustment luôn là Number
      const variants = (values.variants ?? DEFAULT_VARIANTS).map((v) => ({
        ...v,
        priceAdjustment: Number(v.priceAdjustment) || 0,
      }));
      formData.append("variants", JSON.stringify(variants));
      formData.append("customizationFlags", JSON.stringify(values.customizationFlags ?? {}));
      formData.append("allowedToppingIds", JSON.stringify(values.allowedToppingIds ?? []));

      if (newFile) formData.append("image", newFile.originFileObj);

      if (isEdit) {
        const response = await updateProduct(id, formData);
        toast.success("Cập nhật thành công", response.message);
      } else {
        const response = await createProduct(formData);
        toast.success("Thêm thành công", response.message);
      }
      navigate("/products");
    } catch (error) {
      if (error?.errorFields) return;
      toast.error(
        isEdit ? "Cập nhật thất bại" : "Thêm thất bại",
        error?.response?.data?.message ?? "Đã xảy ra lỗi."
      );
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) return null;

  return (
    <div className="product-form-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <Space>
          <Button icon={<ArrowLeft size={18} />} onClick={() => navigate("/products")}>
            Quay lại
          </Button>
          <Title level={4} style={{ margin: 0, marginLeft: 8 }}>
            {isEdit ? "Chỉnh sửa Sản phẩm" : "Thêm Sản phẩm mới"}
          </Title>
        </Space>
        <Space>
          <Button onClick={() => navigate("/products")}>Hủy</Button>
          <Button type="primary" icon={<Save size={18} />} onClick={handleSave} loading={loading}>
            {isEdit ? "Lưu thay đổi" : "Lưu Sản phẩm"}
          </Button>
        </Space>
      </div>

      <Form form={form} layout="vertical" name="productForm">
        <Row gutter={24}>
          {/* CỘT TRÁI */}
          <Col span={16}>
            <Card title="Thông tin chung" variant="borderless" style={{ marginBottom: 24, borderRadius: 8 }}>
              <Form.Item
                name="name"
                label="Tên sản phẩm"
                rules={[{ required: true, message: "Vui lòng nhập tên sản phẩm!" }]}
              >
                <Input placeholder="VD: Trà Sữa Trân Châu Đường Đen" />
              </Form.Item>

              <Form.Item name="description" label="Mô tả chi tiết">
                <TextArea rows={4} placeholder="Nhập mô tả sản phẩm..." />
              </Form.Item>
            </Card>

            <Card title="Định giá & Biến thể (Size)" variant="borderless" style={{ marginBottom: 24, borderRadius: 8 }}>
              <Row gutter={16}>
                <Col span={10}>
                  <Form.Item
                    name="basePrice"
                    label="Giá cơ bản"
                    rules={[{ required: true, message: "Vui lòng nhập giá cơ bản!" }]}
                  >
                    {/* suffix thay addonAfter (antd v6) — Form.Item bind trực tiếp vào InputNumber */}
                    <InputNumber
                      style={{ width: "100%" }}
                      suffix="VNĐ"
                      formatter={formatNumber}
                      parser={parseNumber}
                      min={0}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Divider style={{ margin: "12px 0 20px" }} />
              <Text strong style={{ display: "block", marginBottom: 16 }}>
                Cấu hình Size (S, M, L)
              </Text>

              <Form.List name="variants">
                {(fields) => (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {fields.map(({ key, name, ...restField }) => (
                      <Row key={key} gutter={16} align="middle">
                        <Col span={4}>
                          <Form.Item {...restField} name={[name, "size"]} style={{ marginBottom: 0 }}>
                            <Input readOnly style={{ fontWeight: "bold", textAlign: "center", background: "#f5f5f5" }} />
                          </Form.Item>
                        </Col>
                        <Col span={11}>
                          {/* prefix/suffix thay addonBefore/addonAfter (antd v6) */}
                          <Form.Item {...restField} name={[name, "priceAdjustment"]} style={{ marginBottom: 0 }}>
                            <InputNumber
                              style={{ width: "100%" }}
                              prefix="+"
                              suffix="VNĐ"
                              placeholder="0"
                              formatter={formatNumber}
                              parser={parseNumber}
                              min={0}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={9}>
                          <Form.Item {...restField} name={[name, "isAvailable"]} valuePropName="checked" style={{ marginBottom: 0 }}>
                            <Checkbox>Đang kinh doanh</Checkbox>
                          </Form.Item>
                        </Col>
                      </Row>
                    ))}
                  </div>
                )}
              </Form.List>
            </Card>
          </Col>

          {/* CỘT PHẢI */}
          <Col span={8}>
            <Card title="Hình ảnh sản phẩm" variant="borderless" style={{ marginBottom: 24, borderRadius: 8 }}>
              <style>{`
                .large-upload-product .ant-upload.ant-upload-select,
                .large-upload-product .ant-upload-list-item-container {
                  width: 100% !important;
                  height: 200px !important;
                }
              `}</style>
              {isEdit && currentImageUrl && fileList.every((f) => !f.originFileObj) && (
                <div style={{ marginBottom: 12 }}>
                  <Image
                    width="100%"
                    height={200}
                    src={currentImageUrl}
                    style={{ objectFit: "cover", borderRadius: 8 }}
                  />
                  <div style={{ fontSize: 12, color: "#999", marginTop: 4 }}>
                    Ảnh hiện tại — tải ảnh mới để thay thế
                  </div>
                </div>
              )}
              <Upload
                className="large-upload-product"
                listType="picture-card"
                maxCount={1}
                fileList={fileList.filter((f) => f.originFileObj)}
                beforeUpload={() => false}
                accept="image/*"
                onChange={({ fileList: newList }) => setFileList(newList)}
              >
                {fileList.filter((f) => f.originFileObj).length === 0 && (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <Plus size={20} color="#999" />
                    <div style={{ marginTop: 8, color: "#999", fontSize: 12 }}>Tải ảnh lên</div>
                  </div>
                )}
              </Upload>
            </Card>

            <Card title="Phân loại & Trạng thái" variant="borderless" style={{ marginBottom: 24, borderRadius: 8 }}>
              <Form.Item
                name="categoryId"
                label="Danh mục"
                rules={[{ required: true, message: "Vui lòng chọn danh mục!" }]}
              >
                <Select placeholder="Chọn danh mục" options={categories} />
              </Form.Item>

              <Form.Item name="allowedToppingIds" label="Topping cho phép">
                <Select mode="multiple" placeholder="Chọn topping" options={toppings} allowClear />
              </Form.Item>

              <Form.Item name="status" label="Trạng thái hiển thị" initialValue="active">
                <Select
                  options={[
                    { value: "active", label: "Đang bán" },
                    { value: "out_of_stock", label: "Hết hàng" },
                    { value: "hidden", label: "Ẩn" },
                  ]}
                />
              </Form.Item>

              <Form.Item name="isFeatured" valuePropName="checked" style={{ marginBottom: 0 }}>
                <Switch checkedChildren="Sản phẩm nổi bật" unCheckedChildren="Bình thường" />
              </Form.Item>
            </Card>

            <Card title="Tùy chỉnh (Đá, Đường, Nóng)" variant="borderless" style={{ borderRadius: 8 }}>
              <Form.Item name={["customizationFlags", "allowIceLevel"]} valuePropName="checked" style={{ marginBottom: 12 }}>
                <Checkbox>Cho phép chọn mức Đá</Checkbox>
              </Form.Item>
              <Form.Item name={["customizationFlags", "allowSugarLevel"]} valuePropName="checked" style={{ marginBottom: 12 }}>
                <Checkbox>Cho phép chọn mức Đường</Checkbox>
              </Form.Item>
              <Form.Item name={["customizationFlags", "isHotAvailable"]} valuePropName="checked" style={{ marginBottom: 0 }}>
                <Checkbox>Có phục vụ Nóng</Checkbox>
              </Form.Item>
            </Card>
          </Col>
        </Row>
      </Form>
    </div>
  );
}

export default CreateProduct;
