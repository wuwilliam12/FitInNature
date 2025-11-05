import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import LoadingIndicator from '../../components/Interactions';
import toast from 'react-hot-toast';

// Return a user profile creation modal
function SignUpPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);

  // Handle form submission - CALL BACKEND HERE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Call backend API to create user profile
    console.log('Creating user profile:', { username });
    try {
      const baseUrl =
        process.env.NODE_ENV === 'production'
          ? 'https://cs373-backend.fitinnature.me'
          : 'http://localhost:8080';
      const res = await fetch(`${baseUrl}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const json = await res.json();
      if (!res.ok) {
        toast.error('Signup failed: ' + (json.error || 'Unknown error'));
        throw new Error(json.error || 'Signup failed');
      }

      // Redirect to login page after creation
      toast.success('Signup successful!');
      navigate('/login');
    } catch (err) {
      console.error('Error creating profile', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingIndicator text="Creating profile..." />;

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
              <h1 className="text-center mb-4">Create Your Profile</h1>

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
                <label htmlFor="password" className="form-label fw-semibold">
                  Password
                </label>
                <input
                  type="password"
                  className="form-control mb-4"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                />

                {/* Submit button */}
                <button type="submit" className="btn btn-primary btn-lg rounded-pill w-100 mb-3">
                  Create Profile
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

export default SignUpPage;
