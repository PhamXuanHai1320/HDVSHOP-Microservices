import { Outlet } from 'react-router-dom';
import Header from '../components/Header/Header';
import './MainLayout.css';

/**
 * MainLayout - Layout chung cho toàn bộ ứng dụng
 * Bao gồm: Header (fixed) + Container + Outlet (nội dung trang)
 */
const MainLayout = () => {
  return (
    <div className="main-layout">
      {/* Header - dùng chung cho tất cả trang */}
      <Header />
      
      {/* Container - cố định chiều rộng và canh giữa */}
      <div className="container">
        <Outlet />
      </div>
    </div>
  );
};

export default MainLayout;
