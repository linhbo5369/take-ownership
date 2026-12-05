import React from "react";
import { Link } from "react-router-dom";
import BatteryBar from "./BatteryBar";
import GradeBadge from "./GradeBadge";
import { categoryName } from "../constants";
import { fmtMoney } from "../format";
import type { Product } from "../types";

export default function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock === 0;
  const [imageError, setImageError] = React.useState(false);
  const imageSrc = product.image ? `/${product.image}` : "";
  const noImage = !product.image || imageError;

  return (
    <Link to={`/san-pham/${product.id}`} className="card product-card">
      <div className="card-photo">
        {noImage ? (
          <div className="no-image">Chưa có ảnh</div>
        ) : (
          <img
            src={imageSrc}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
          />
        )}
        {soldOut && <span className="sold-out">Hết hàng</span>}
      </div>
      <div className="card-body">
        <div className="card-top">
          <GradeBadge grade={product.grade} />
          <BatteryBar value={product.battery} />
        </div>
        <h3 className="card-name">{product.name}</h3>
        <p className="card-cat">{categoryName(product.category)}</p>
        <p className="card-price">{fmtMoney(product.price)}</p>
      </div>
    </Link>
  );
}

