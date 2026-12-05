import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cartCount } from "../store/cart";

export default function Header() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const update = () => setCount(cartCount());
    update();
    window.addEventListener("to-cart-changed", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("to-cart-changed", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">
          Take <em>Ownership</em>
        </Link>
        <nav className="nav">
          <Link to="/" className="nav-link">
            Cửa hàng
          </Link>
          <Link to="/admin/san-pham" className="nav-link">
            Sản phẩm
          </Link>
          <Link to="/admin/don-hang" className="nav-link">
            Đơn hàng
          </Link>
          <Link to="/cart" className="nav-link cart-link">
            Giỏ hàng <span className="cart-count">{count}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
