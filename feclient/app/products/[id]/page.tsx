import { getProductById } from "@/components/services/product.services";
import ProductDetailClient from "./ProductDetailClient";

async function ProductDetail({
  params,
}: {
  params: { id: string };
}) {
  const { id } = await params;
  const product = await getProductById(id);

  return <ProductDetailClient product={product} />;
}

export default ProductDetail;
