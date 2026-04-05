import './Banner.css';

/**
 * Banner Component - Banner hiển thị ngay dưới header
 * 
 * Props:
 * - title: tiêu đề banner
 * - subtitle: tiêu đề phụ
 * - backgroundImage: URL ảnh nền (optional)
 */
const Banner = ({ title, subtitle, backgroundImage }) => {
  const bannerStyle = backgroundImage
    ? { backgroundImage: `url(${backgroundImage})` }
    : {};

  return (
    <section className="banner" style={bannerStyle}>
      {/* Overlay - tối màu để tăng contrast */}
      <div className="banner-overlay"></div>
      
      {/* Content */}
      <div className="banner-content">
        <h1 className="banner-title">{title}</h1>
        {subtitle && <p className="banner-subtitle">{subtitle}</p>}
      </div>
    </section>
  );
};

export default Banner;
