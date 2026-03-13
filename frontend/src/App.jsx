import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ThreeBackground from './components/ThreeBackground';
import Search from './pages/Search';
import BulkUpload from './pages/BulkUpload';
import Login from './pages/Login';
import Signup from './pages/Signup';

import { AuthProvider } from './context/AuthContext';

function App() {
    return (
        <AuthProvider>
            <Router>
                <ThreeBackground />
                <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 1 }}>
                    <Navbar />

                    <div style={{ flex: 1 }}>
                        <Routes>
                            <Route path="/" element={<Search />} />
                            <Route path="/upload" element={<BulkUpload />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/signup" element={<Signup />} />
                        </Routes>
                    </div>

                    <footer style={{
                        textAlign: 'center',
                        padding: '2rem',
                        color: 'var(--text-gray)',
                        fontSize: '0.8rem',
                        borderTop: '1px solid rgba(255,255,255,0.05)'
                    }}>
                        Simulated AI Matching System - Local Demo
                    </footer>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
