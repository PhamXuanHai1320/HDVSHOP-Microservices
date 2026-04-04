import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Home as HomeIcon, LogOut, MapPin, Shield, User } from 'lucide-react';
import api from '../lib/api';

const quickActions = [
    {
        icon: User,
        title: 'Tài khoản thành viên',
        description: 'Xem thông tin cá nhân, trạng thái đăng nhập và ưu đãi của bạn.'
    },
    {
        icon: MapPin,
        title: 'Địa chỉ giao hàng',
        description: 'Lưu địa chỉ để đặt vợt, giày và phụ kiện cầu lông nhanh hơn.'
    },
    {
        icon: Shield,
        title: 'Bảo mật đơn hàng',
        description: 'Mọi phiên đăng nhập đều đi qua API Gateway trước khi vào hệ thống.'
    }
];

const Home = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        }

        const fetchProfile = async () => {
            try {
                const response = await api.get('/api/users/me');
                const profile = response.data?.data || response.data;
                if (profile) {
                    setUser(profile);
                    localStorage.setItem('user', JSON.stringify(profile));
                }
            } catch (error) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('/login');
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className="home-shell">
            <header className="topbar">
                <Link to="/" className="brand">
                    <HomeIcon size={18} />
                    <span>HDVSHOP</span>
                </Link>
                <button type="button" className="ghost-button" onClick={handleLogout}>
                    <LogOut size={18} />
                    Đăng xuất
                </button>
            </header>

            <main className="home-grid">
                <section className="hero-panel">
                    <p className="eyebrow">Badminton Shop</p>
                    <h1>
                        {loading ? 'Đang tải hồ sơ...' : `Xin chào, ${user?.name || 'bạn'}`}
                    </h1>
                    <p className="hero-copy">
                        Chào mừng bạn đến với HDVSHOP - nơi mua sắm vợt cầu lông, giày thi đấu, áo quần và phụ kiện chính hãng.
                    </p>
                </section>

                <aside className="side-panel">
                    {quickActions.map((item) => {
                        const Icon = item.icon;
                        return (
                            <article key={item.title} className="action-card">
                                <div className="action-card__icon">
                                    <Icon size={18} />
                                </div>
                                <div>
                                    <h2>{item.title}</h2>
                                    <p>{item.description}</p>
                                </div>
                            </article>
                        );
                    })}
                </aside>
            </main>
        </div>
    );
};

export default Home;