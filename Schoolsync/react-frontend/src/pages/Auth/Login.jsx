import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './styles.css';

const Login = () => {
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch('http://localhost/Schoolsync/php-backend/api/auth.php?action=login', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: formData.username,
                    password: formData.password
                })
            });

            if (!response.ok) {
                // Try to parse error response
                let errorMessage = 'Login failed';
                try {
                    const errorData = await response.json();
                    errorMessage = errorData.error || errorMessage;
                } catch (parseError) {
                    // If response is not JSON, use status text
                    errorMessage = response.statusText || errorMessage;
                }
                setError(errorMessage);
                setLoading(false);
                return;
            }

            const data = await response.json();

            if (data.success) {
                // Login successful, redirect to dashboard
                navigate('/dashboard');
            } else {
                setError(data.error || 'Login failed');
                setLoading(false);
            }
        } catch (error) {
            console.error('Login error:', error);
            setError(error.message || 'An error occurred during login. Please check your connection.');
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    return (
        <div className="container">
            <h2>Login</h2>
            {error && <p style={{color: 'red'}}>{error}</p>}
            <form onSubmit={handleSubmit}>
                <label>Username:</label><br/>
                <input 
                    type="text" 
                    name="username" 
                    value={formData.username}
                    onChange={handleChange}
                    required 
                /><br/>
                <label>Password:</label><br/>
                <input 
                    type="password" 
                    name="password" 
                    value={formData.password}
                    onChange={handleChange}
                    required 
                /><br/><br/>
                <button type="submit" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                </button>
            </form>
        </div>
    );
};

export default Login;

