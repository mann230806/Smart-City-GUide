import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Signup() {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (message) setMessage('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (formData.password !== formData.confirmPassword) {
            setIsError(true);
            setMessage('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            setIsError(true);
            setMessage('Password must be at least 6 characters');
            return;
        }

        setMessage('');
        setIsError(false);
        setIsLoading(true);

        try {
            const res = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    password: formData.password
                })
            });

            const data = await res.json();

            if (res.ok) {
                setMessage('Account created! Redirecting to login...');
                setTimeout(() => navigate('/login'), 2000);
            } else {
                setIsError(true);
                setMessage(data.message || 'Registration failed. Try a different email.');
            }
        } catch (err) {
            setIsError(true);
            setMessage('Failed to connect to server');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="signup-page">
            <div className="auth-box">
                <h1>Join the Journey</h1>
                <p>Create your account for personalized city guides</p>

                {message && (
                    <div className={`auth-message ${isError ? 'error' : 'success'}`}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="input-group">
                        <label htmlFor="name">Full Name</label>
                        <input 
                            type="text" 
                            id="name"
                            name="name" 
                            placeholder="e.g. John Doe" 
                            required 
                            value={formData.name} 
                            onChange={handleChange}
                            disabled={isLoading}
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="email">Email Address</label>
                        <input 
                            type="email" 
                            id="email"
                            name="email" 
                            placeholder="e.g. john@example.com" 
                            required 
                            value={formData.email} 
                            onChange={handleChange}
                            disabled={isLoading}
                        />
                    </div>

                    <div className="input-row" style={{ display: 'flex', gap: '15px' }}>
                        <div className="input-group" style={{ flex: 1 }}>
                            <label htmlFor="password">Password</label>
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
                        </div>
                        <div className="input-group" style={{ flex: 1 }}>
                            <label htmlFor="confirmPassword">Confirm</label>
                            <input 
                                type={showPassword ? "text" : "password"} 
                                id="confirmPassword"
                                name="confirmPassword" 
                                placeholder="••••••••" 
                                required 
                                value={formData.confirmPassword} 
                                onChange={handleChange}
                                disabled={isLoading}
                            />
                        </div>
                    </div>

                    <div style={{ textAlign: 'right', marginTop: '-10px' }}>
                        <button 
                            type="button" 
                            onClick={() => setShowPassword(!showPassword)}
                            style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: '0.8rem' }}
                        >
                            {showPassword ? "Hide Passwords" : "Show Passwords"}
                        </button>
                    </div>

                    <button type="submit" className="auth-btn" disabled={isLoading}>
                        {isLoading ? (
                            <><span className="auth-loading-spinner"></span> Creating Account...</>
                        ) : "Sign Up"}
                    </button>
                </form>

                <div className="auth-footer">
                    Already have an account? <Link to="/login">Login here</Link>
                    <div style={{ marginTop: '10px' }}>
                         <Link to="/" style={{ fontSize: '0.85rem', opacity: 0.8 }}>← Back to Home</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Signup;