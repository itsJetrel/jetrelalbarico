import React, { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import './ChangePassword.css';

const ChangePassword = () => {
    const [formData, setFormData] = useState({
        current_password: '',
        new_password: '',
        confirm_password: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (formData.new_password !== formData.confirm_password) {
            setError('New passwords do not match.');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('http://localhost/Schoolsync/php-backend/api/auth.php?action=change_password', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    current_password: formData.current_password,
                    new_password: formData.new_password
                })
            });

            if (!response.ok) {
                // Try to parse error response
                let errorMessage = 'Failed to change password';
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
                setSuccess('Password changed successfully.');
                setFormData({
                    current_password: '',
                    new_password: '',
                    confirm_password: ''
                });
            } else {
                setError(data.error || 'Failed to change password');
            }
        } catch (error) {
            console.error('Change password error:', error);
            setError(error.message || 'An error occurred while changing password. Please check your connection.');
        } finally {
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
        <div className="dashboard">
            <Sidebar />
            <div className="main">
                <div className="form-container">
                    <h2 style={{marginBottom: '15px'}}>Change Password</h2>

                    {error && <div className="message error">{error}</div>}
                    {success && <div className="message success">{success}</div>}

                    <form onSubmit={handleSubmit}>
                        <label>Current Password:</label>
                        <input 
                            type="password" 
                            name="current_password" 
                            value={formData.current_password}
                            onChange={handleChange}
                            required 
                        />

                        <label>New Password:</label>
                        <input 
                            type="password" 
                            name="new_password" 
                            value={formData.new_password}
                            onChange={handleChange}
                            required 
                        />

                        <label>Confirm New Password:</label>
                        <input 
                            type="password" 
                            name="confirm_password" 
                            value={formData.confirm_password}
                            onChange={handleChange}
                            required 
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? 'Changing...' : 'Change Password'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ChangePassword;

