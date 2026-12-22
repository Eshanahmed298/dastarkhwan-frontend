import { Link, Route, Routes } from 'react-router-dom';
import Header from './components/Header.jsx';
import AdminPage from './pages/AdminPage.jsx';
import KitchenPage from './pages/KitchenPage.jsx';
import HomePage from './pages/HomePage.jsx';
import MenuPage from './pages/MenuPage.jsx';
import QrPage from './pages/QrPage.jsx';

function NotFound() {
  return (
    <div className="wrap narrow">
      <p className="state">
        This page does not exist.
        <br />
        <Link to="/">Back to the menu</Link>
      </p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/table/:tableId" element={<MenuPage />} />
          <Route path="/kitchen" element={<KitchenPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/qr" element={<QrPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}
