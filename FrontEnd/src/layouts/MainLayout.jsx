import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar/Navbar.jsx';

export default function MainLayout() {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}