import { Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import Cart from "./pages/Cart";
import Home from "./pages/Home";

export default function App() {
  return (
    <div className="page">
      <Header />
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cart" element={<Cart />} />
        </Routes>
      </main>
      <footer className="footer">
        Thiết bị đã tân tạo, hạng và pin rõ ràng — Take Ownership.
      </footer>
    </div>
  );
}
