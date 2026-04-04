import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck, Sparkles } from 'lucide-react';
import api from '../lib/api';

const Login = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);

        try {
            const response = await api.post('/api/users/login', formData);
            const payload = response.data?.data || response.data;
            const user = payload?.user;
            const token = payload?.token;

            if (token && user) {
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(user));
                navigate('/');
            } else {
                throw new Error('Phản hồi đăng nhập không hợp lệ');
            }
        } catch (error) {
            const message = error.response?.data?.error || error.message || 'Email hoặc mật khẩu không đúng!';
            window.alert(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-shell">
            <div className="auth-card auth-card--split">
                <section className="auth-hero">
                    <div className="auth-hero__badge">
                        <ShieldCheck size={16} />
                        <span>HDVSHOP</span>
                    </div>
                    <h1>Đăng nhập để mua sắm cầu lông nhanh hơn.</h1>
                </section>

                <section className="auth-panel">
                    <div className="auth-panel__title">
                        <Sparkles size={18} />
                        <span>Đăng nhập HDVSHOP</span>
                    </div>
                    <form className="form-stack" onSubmit={handleSubmit}>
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
                            <div className="password-field">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    className="icon-button"
                                    onClick={() => setShowPassword((value) => !value)}
                                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </label>

                        <button type="submit" className="primary-button" disabled={loading}>
                            {loading ? 'Đang đăng nhập...' : 'Vào HDVSHOP'}
                        </button>
                    </form>

                    <p className="auth-link-row">
                        Bạn chưa có tài khoản? <Link to="/register">Đăng ký thành viên</Link>
                    </p>
                </section>
            </div>
        </div>
    );
};

export default Login;