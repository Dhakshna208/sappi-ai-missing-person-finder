import { useState } from 'react';
import axios from 'axios';

const BulkUpload = () => {
    const [files, setFiles] = useState([]);
    const [uploaderEmail, setUploaderEmail] = useState('');
    const [uploaderPhone, setUploaderPhone] = useState('');
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState([]);

    const handleFileChange = (e) => {
        setFiles(e.target.files);
    };

    const handleUpload = async () => {
        if (files.length === 0) return;

        setLoading(true);
        setStatus('Uploading and processing...');
        const formData = new FormData();
        for (let i = 0; i < files.length; i++) {
            formData.append('images', files[i]);
        }

        formData.append('uploaderEmail', uploaderEmail);
        formData.append('uploaderPhone', uploaderPhone);
        formData.append('source', 'Community Contribution');
        formData.append('location', 'Global Entry');

        try {
            const res = await axios.post('http://localhost:5000/api/bulk-upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setResults(res.data.results || []);
            setStatus('Upload Complete!');
        } catch (err) {

            console.error(err);
            setStatus('Upload Failed. Ensure Backend is running.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <h1 className="page-title">Bulk Database Upload</h1>
            <p style={{ color: 'var(--text-gray)', marginBottom: '2rem' }}>
                Populate the database with known images to build the search index.
            </p>

            <div className="card" style={{ maxWidth: '600px' }}>
                <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-gray)' }}>Uploader Email</label>
                    <input
                        type="email"
                        placeholder="your@email.com"
                        value={uploaderEmail}
                        onChange={(e) => setUploaderEmail(e.target.value)}
                        className="input-field"
                    />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-gray)' }}>Uploader Phone</label>
                    <input
                        type="text"
                        placeholder="+1 234 567 890"
                        value={uploaderPhone}
                        onChange={(e) => setUploaderPhone(e.target.value)}
                        className="input-field"
                    />
                </div>

                <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-gray)' }}>Select Images</label>
                    <input
                        type="file"
                        multiple
                        onChange={handleFileChange}
                        className="input-field"
                    />
                </div>

                <button
                    onClick={handleUpload}
                    className="btn btn-primary"
                    disabled={loading}
                    style={{ width: '100%', opacity: loading ? 0.7 : 1 }}
                >
                    {loading ? 'Processing Images...' : 'Upload & Index'}
                </button>

                {status && <div style={{ marginTop: '1rem', color: status.includes('Failed') ? 'var(--error)' : 'var(--success)' }}>{status}</div>}
            </div>

            {results.length > 0 && (
                <div style={{ marginTop: '2rem' }}>
                    <h3>Processed Results</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                        {results.map((res, idx) => (
                            <div key={idx} className="card" style={{ padding: '1rem', fontSize: '0.9rem' }}>
                                <div><strong>{res.file}</strong></div>
                                <div style={{ color: 'var(--success)', marginTop: '0.5rem' }}>{res.status}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-gray)' }}>ID: {res.id}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default BulkUpload;
