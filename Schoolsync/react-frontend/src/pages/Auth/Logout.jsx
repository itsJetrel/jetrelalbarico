import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Logout = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const logout = async () => {
            try {
                await fetch('http://localhost/Schoolsync/php-backend/api/auth.php?action=logout', {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    }
                });
            } catch (error) {
                console.error('Logout error:', error);
            } finally {
                navigate('/login');
            }
        };

        logout();
    }, [navigate]);

    return <div>Logging out...</div>;
};

export default Logout;

