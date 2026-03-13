import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Search = () => {
    const { token, user, logout } = useAuth();
    const [file, setFile] = useState(null);
    const [email, setEmail] = useState(user?.email || '');
    const [loading, setLoading] = useState(false);
    const [matches, setMatches] = useState([]);
    const [searched, setSearched] = useState(false);

    if (!token) {
        return (
            <div className="container" style={{ textAlign: 'center', marginTop: '4rem' }}>
                <div className="card" style={{ maxWidth: '500px', margin: '0 auto' }}>
                    <h2 style={{ color: 'var(--warning)' }}>🔒 Access Restricted</h2>
                    <p style={{ margin: '1rem 0', color: 'var(--text-gray)' }}>
                        You must be logged in to search the Missing Persons database. This ensures privacy and security for all users.
                    </p>
                    <Link to="/login" className="btn btn-primary" style={{ display: 'inline-block', marginTop: '1rem' }}>
                        Login to Continue
                    </Link>
                </div>
            </div>
        );
    }

    const handleSearch = async () => {
        if (!file) return;

        setLoading(true);
        setMatches([]);
        setSearched(false);

        const formData = new FormData();
        formData.append('image', file);
        formData.append('email', email);
        formData.append('saveCase', 'true');

        try {
            const res = await axios.post('http://localhost:5000/api/search-missing', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });
            setMatches(res.data.matches);
        } catch (err) {
            console.error(err);
            if (err.response && err.response.status === 401) {
                alert('Session expired. Please login again.');
                logout();
            } else {
                alert('Search failed. Check console.');
            }
        } finally {
            setLoading(false);
            setSearched(true);
        }
    };

    return (
        <div className="container">
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h1 className="page-title" style={{ fontSize: '3rem', marginBottom: '1rem' }}>Find Missing Persons</h1>
                <p style={{ color: 'var(--text-gray)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
                    Upload a photo to search our secure database. Using advanced AI facial recognition to reconnect families.
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'start' }}>
                {/* Upload Section */}
                <div className="card">
                    <h2 style={{ marginTop: 0 }}>Upload Photo</h2>
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-gray)' }}>Missing Person Image</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setFile(e.target.files[0])}
                            className="input-field"
                        />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-gray)' }}>Your Email (for alerts)</label>
                        <input
                            type="email"
                            placeholder="Enter email for future match notifications"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="input-field"
                        />
                    </div>

                    <button
                        onClick={handleSearch}
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '1rem' }}
                        disabled={loading}
                    >
                        {loading ? 'Analyzing Faces...' : 'Run Search'}
                    </button>
                </div>

                {/* Results Section */}
                <div>
                    {loading && (
                        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem', border: '1px border var(--primary)' }}>
                            <div className="scan-container" style={{ width: '100px', height: '100px', margin: '0 auto 1.5rem', borderRadius: '50%', border: '2px solid var(--primary)' }}>
                                <div className="scan-line" style={{ borderRadius: '50%' }}></div>
                                <div style={{ fontSize: '3rem', marginTop: '1.2rem' }}>🧬</div>
                            </div>
                            <h3 style={{ letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--primary)' }}>Scanning Neural Network...</h3>
                            <p style={{ color: 'var(--text-gray)' }}>Accessing global vector database.</p>
                        </div>
                    )}


                    {!loading && searched && matches.length === 0 && (
                        <div className="card" style={{ borderLeft: '4px solid var(--warning)' }}>
                            <h3>No Immediate Matches Found</h3>
                            <p style={{ color: 'var(--text-gray)' }}>
                                Don't worry. This case has been <strong>saved</strong> to our system.
                                We will automatically scan all new uploads against this image and email you at <strong>{email}</strong> if a match is found in the future.
                            </p>
                        </div>
                    )}

                    {!loading && matches.length > 0 && (
                        <div>
                            <h3 style={{ marginTop: 0 }}>Potential Matches Found ({matches.length})</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                {matches.map((match, idx) => (
                                    <div key={idx} className="card" style={{
                                        borderLeft: `6px solid ${match.confidence > 0.8 ? 'var(--success)' : 'var(--warning)'}`,
                                        padding: '0'
                                    }}>
                                        <div style={{ display: 'flex', gap: '1rem' }}>
                                            <div className="scan-container" style={{ width: '150px', height: '150px', borderRadius: '12px 0 0 12px' }}>
                                                <div className="scan-line"></div>
                                                <img
                                                    src={match.imageUrl}
                                                    alt="match"
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        objectFit: 'cover'
                                                    }}
                                                    onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=No+Image'; }}
                                                />
                                            </div>
                                            <div style={{ padding: '1rem', flex: 1, display: 'flex', justifyContent: 'space-between' }}>
                                                <div>
                                                    <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                                                        {match.confidence > 0.9 ? 'Strong Match' : 'Potential Match'}
                                                    </div>
                                                    <div style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
                                                        <strong>Location:</strong> {match.location}
                                                    </div>
                                                    <div style={{ marginTop: '1rem', padding: '0.8rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px' }}>
                                                        <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--primary)', fontWeight: 'bold' }}>Contact Informant</div>
                                                        <div style={{ fontSize: '0.9rem', marginTop: '0.2rem' }}>📧 {match.uploaderEmail}</div>
                                                        <div style={{ fontSize: '0.9rem' }}>📞 {match.uploaderPhone}</div>
                                                    </div>
                                                </div>
                                                <div style={{ textAlign: 'center', minWidth: '80px' }}>
                                                    <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: match.confidence > 0.8 ? 'var(--success)' : 'var(--warning)' }}>
                                                        {(match.confidence * 100).toFixed(0)}%
                                                    </div>
                                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-gray)' }}>CONFIDENCE</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default Search;
