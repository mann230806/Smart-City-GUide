import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (message) setMessage(''); // Clear message on type
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Basic validation
        if (!formData.email || !formData.password) {
            setIsError(true);
            setMessage('Please fill in all fields');
            return;
        }

        setMessage('');
        setIsError(false);
        setIsLoading(true);

        try {
            const res = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await res.json();

            if (res.ok) {
                setMessage('Success! Redirecting...');
                localStorage.setItem('token', data.token);
                setTimeout(() => navigate('/'), 1500); 
            } else {
                setIsError(true);
                setMessage(data.message || 'Invalid credentials. Please try again.');
            }
        } catch (err) {
            setIsError(true);
            setMessage('Server connection failed. Is the backend running?');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="auth-box">
                <h1>Welcome Back</h1>
                <p>Sign in to continue your city exploration</p>

                {message && (
                    <div className={`auth-message ${isError ? 'error' : 'success'}`}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="input-group">
                        <label htmlFor="email">Email Address</label>
                        <input 
                            type="email" 
                            id="email"
                            name="email" 
                            placeholder="e.g. wanderer@example.com" 
                            required 
                            value={formData.email} 
                            onChange={handleChange}
                            disabled={isLoading}
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <div className="password-container">
                            <input 
                                type={showPassword ? "text" : "password"} 
                                id="password"
                                name="password" 
                                placeholder="••••••••" 
                                required 
                                value={formData.password} 
                                onChange={handleChange}
                                disabled={isLoading}
                            />
                            <button 
                                type="button" 
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                tabIndex="-1"
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="auth-btn" disabled={isLoading}>
                        {isLoading ? (
                            <><span className="auth-loading-spinner"></span> Signing In...</>
                        ) : "Login"}
                    </button>
                </form>

                <div className="auth-footer">
                    New user? <Link to="/signup">Create an account</Link>
                    <div style={{ marginTop: '10px' }}>
                         <Link to="/" style={{ fontSize: '0.85rem', opacity: 0.8 }}>← Back to Home</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;