import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BadgeCheck, Sparkles } from 'lucide-react';
import api from '../lib/api';

const Register = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            window.alert('Mật khẩu nhập lại không khớp!');
            return;
        }

        setLoading(true);

        try {
            const response = await api.post('/api/users/register', {
                name: formData.name,
                email: formData.email,
                password: formData.password
            });

            if (response.data?.success) {
                window.alert('Đăng ký thành công!');
                navigate('/login');
            } else {
                throw new Error('Đăng ký thất bại');
            }
        } catch (error) {
            const message = error.response?.data?.error || error.message || 'Đăng ký thất bại, vui lòng thử lại!';
            window.alert(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-shell auth-shell--register">
            <div className="auth-card auth-card--register">
                <section className="auth-panel auth-panel--wide">
                    <div className="auth-panel__title">
                        <Sparkles size={18} />
                        <span>Đăng ký thành viên HDVSHOP</span>
                    </div>

                    <h1 className="section-heading">Tạo tài khoản HDVSHOP trong vài giây.</h1>

                    <form className="form-stack" onSubmit={handleSubmit}>
                        <label className="field">
                            <span>Họ và tên</span>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Nguyễn Văn A"
                                required
                            />
                        </label>

                        <label className="field">
                            <span>Email</span>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="tenban@gmail.com"
                                required
                            />
                        </label>

                        <label className="field">
                            <span>Mật khẩu</span>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Tối thiểu 6 ký tự"
                                required
                            />
                        </label>

                        <label className="field">
                            <span>Nhập lại mật khẩu</span>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Nhập lại mật khẩu"
                                required
                            />
                        </label>

                        <label className="checkbox-row">
                            <input type="checkbox" required />
                            <span>Tôi đồng ý với điều khoản mua hàng và chính sách bảo mật của HDVSHOP.</span>
                        </label>

                        <button type="submit" className="primary-button" disabled={loading}>
                            {loading ? 'Đang tạo tài khoản...' : 'Đăng ký ngay'}
                        </button>
                    </form>

                    <p className="auth-link-row">
                        Bạn đã có tài khoản? <Link to="/login">Đăng nhập HDVSHOP</Link>
                    </p>
                </section>

                <aside className="auth-aside">
                    <div className="feature-card">
                        <BadgeCheck size={22} />
                        <h2>Thanh toán an toàn</h2>
                        <p>Tài khoản HDVSHOP được lưu an toàn để bạn mua vợt, giày và phụ kiện cầu lông thuận tiện hơn.</p>
                    </div>
                    <div className="feature-card feature-card--soft">
                        <span className="feature-card__pill">01</span>
                        <p>Đăng ký một lần, dùng cho hồ sơ thành viên, địa chỉ giao hàng và ưu đãi riêng của HDVSHOP.</p>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default Register;