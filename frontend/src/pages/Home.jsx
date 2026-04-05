import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { getAllProducts } from '../services/productService';
import Banner from '../components/Banner/Banner';
import ProductList from '../components/ProductList/ProductList';

const Home = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [productsLoading, setProductsLoading] = useState(true);
    const [productsError, setProductsError] = useState(null);
    const abortControllerRef = useRef(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get('/api/users/me');
                const profile = response.data?.data || response.data;
                if (profile) {
                    localStorage.setItem('user', JSON.stringify(profile));
                }
            } catch (error) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('/login');
            }
        };

        fetchProfile();
    }, [navigate]);

    // Fetch products
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                abortControllerRef.current?.abort();
                abortControllerRef.current = new AbortController();

                setProductsLoading(true);
                setProductsError(null);

                const data = await getAllProducts(abortControllerRef.current.signal);
                setProducts(Array.isArray(data) ? data : []);
            } catch (err) {
                if (err.name !== 'AbortError') {
                    setProductsError(err.message || 'Không thể tải sản phẩm');
                }
            } finally {
                setProductsLoading(false);
            }
        };

        fetchProducts();

        return () => {
            abortControllerRef.current?.abort();
        };
    }, []);

    return (
        <div className="home-shell">
            <Banner
                title="Cửa Hàng Cầu Lông HDVSHOP"
                subtitle="Tất cả những gì bạn cần cho trận đấu hoàn hảo"
            />

            {/* Product List */}
            <ProductList
                products={products}
                loading={productsLoading}
                error={productsError}
                onRetry={() => window.location.reload()}
            />
        </div>
    );
};

export default Home;