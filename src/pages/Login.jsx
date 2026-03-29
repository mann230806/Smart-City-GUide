import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setIsError(false);

        try {
            const res = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await res.json();

            if (res.ok) {
                setMessage('Login successful!');
                localStorage.setItem('token', data.token);
                setTimeout(() => navigate('/'), 1000); // go home
            } else {
                setIsError(true);
                setMessage(data.message || 'Error occurred');
            }
        } catch (err) {
            setIsError(true);
            setMessage('Failed to connect to server');
        }
    };

    return (
        <div className="login-page">
            <div className="login-box">
                <h1>Login</h1>
                {message && <p style={{ color: isError ? 'red' : 'green', marginBottom: '10px' }}>{message}</p>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <input type="email" name="email" placeholder="Enter Email" required value={formData.email} onChange={handleChange} />
                    <input type="password" name="password" placeholder="Enter Password" required value={formData.password} onChange={handleChange} />

                    <button type="submit" className="main-btn">Login</button>
                </form>

                <p style={{ marginTop: '15px' }}>
                    New user? <Link to="/signup">Create account</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;