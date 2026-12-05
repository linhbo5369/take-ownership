import { Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import AdminOrders from "./pages/AdminOrders";
import AdminProducts from "./pages/AdminProducts";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Confirmation from "./pages/Confirmation";
import Home from "./pages/Home";
import Product from "./pages/Product";

export default function App() {
  return (
    <div className="page">
      <Header />
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/san-pham/:id" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/thanh-toan" element={<Checkout />} />
          <Route path="/xac-nhan/:code" element={<Confirmation />} />
          <Route path="/admin/don-hang" element={<AdminOrders />} />
          <Route path="/admin/san-pham" element={<AdminProducts />} />
        </Routes>
      </main>
      <footer className="footer">
        Thiết bị đã tân tạo, hạng và pin rõ ràng — Take Ownership.
      </footer>
    </div>
  );
}
