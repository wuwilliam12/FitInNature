import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import LoadingIndicator from '../../components/Interactions';
import toast from 'react-hot-toast';

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [username, setUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Handle form submission - CALL BACKEND HERE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Call backend API to create user profile
    console.log('Changing password:', username);

    try {
      const baseUrl =
        process.env.NODE_ENV === 'production'
          ? 'https://cs373-backend.fitinnature.me'
          : 'http://localhost:8080';
      const res = await fetch(`${baseUrl}/auth/change_password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, newPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error('Change password failed: ' + (json.error || 'Unknown error'));
        throw new Error(json.error || 'Change password failed');
      }

      toast.success('Password changed successfully!');
      navigate('/login'); // Redirect to login page after password change
    } catch (err) {
      console.error('Error changing password', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingIndicator />;

  return (
    <>
      <div
        className="row g-0"
        style={{
          minHeight: '100vh',
          width: '100vw',
          backgroundImage: 'linear-gradient(to right, #05b448ff, #0d6efdff)',
        }}
      >
        <div className="d-flex justify-content-center align-items-center">
          <div className="card shadow-lg border-0 p-4">
            <div className="card-body">
              <h1 className="text-center mb-4">Forgot your password?</h1>

              <form onSubmit={handleSubmit}>
                {/* Username input */}
                <label htmlFor="username" className="form-label fw-semibold">
                  Username
                </label>
                <input
                  type="text"
                  className="form-control mb-3"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                />

                {/* password input */}
                <label htmlFor="newPassword" className="form-label fw-semibold">
                  New password
                </label>
                <input
                  type="password"
                  className="form-control mb-4"
                  id="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password"
                />

                {/* Submit button */}
                <button type="submit" className="btn btn-primary btn-lg rounded-pill w-100 mb-3">
                  Change password
                </button>

                {/* Return button */}
                <div className="text-center">
                  <button onClick={() => navigate('/login')} type="button" className="btn">
                    <i className="fa-solid fa-arrow-left me-2"></i> Return
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ForgotPasswordPage;
