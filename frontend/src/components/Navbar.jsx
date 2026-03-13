import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
    };

    return (
        <nav style={{
            padding: '1rem 2rem',
            background: 'rgba(30, 41, 59, 0.8)',
            backdropFilter: 'blur(10px)',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'sticky',
            top: 0,
            zIndex: 100
        }}>
            <Link to="/" style={{ textDecoration: 'none', fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.8rem' }}>🔍</span>
                <span style={{
                    background: 'linear-gradient(to right, #3b82f6, #2dd4bf)',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                }}>FindThem</span>
            </Link>
            <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                <Link to="/" style={{ fontWeight: '500', color: 'var(--text-light)' }}>Find Missing</Link>
                <Link to="/upload" style={{ fontWeight: '500', color: 'var(--text-gray)' }}>Upload Database</Link>

                {user ? (
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginLeft: '1rem' }}>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-gray)' }}>Hi, <strong>{user.name}</strong></div>
                        <button onClick={handleLogout} className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', background: 'rgba(231, 76, 60, 0.2)', color: '#e74c3c' }}>Logout</button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', gap: '1rem', marginLeft: '1rem' }}>
                        <Link to="/login" className="btn" style={{ padding: '0.4rem 1rem' }}>Login</Link>
                        <Link to="/signup" className="btn btn-primary" style={{ padding: '0.4rem 1rem' }}>Sign Up</Link>
                    </div>
                )}
            </div>
        </nav>
    );
};


export default Navbar;
