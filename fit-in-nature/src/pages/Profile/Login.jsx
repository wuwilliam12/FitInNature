import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../contexts/UserContext';

import LoadingIndicator from '../../components/Interactions';
import toast from 'react-hot-toast';

// Return a login page component
function LoginPage() {
  const navigate = useNavigate();
  const { setUser } = useUser(); // add this near top of component

  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [remember, setRemember] = useState(false);

  const [loading, setLoading] = useState(false);

  // Handle form submission - CALL BACKEND HERE
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Call backend API to create user profile
    console.log('Logging in user:', usernameInput);

    try {
      const baseUrl =
        process.env.NODE_ENV === 'production'
          ? 'https://cs373-backend.fitinnature.me'
          : 'http://localhost:8080';
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernameInput, passwordInput, remember }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error('Login failed: ' + (json.error || 'Unknown error'));
        throw new Error(json.error || 'Login failed');
      }

      const token = json.access_token;

      if (remember) {
        localStorage.setItem('jwt', token); // persists after browser close
      } else {
        sessionStorage.setItem('jwt', token); // cleared on tab close
      }

      setUser(json.user);
      toast.success(`Welcome back, ${json.user.username}!`);

      // Redirect to profile page after login
      navigate('/profile');
    } catch (err) {
      console.error('Error logging in', err);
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
        {/* Left side */}
        <div
          className="d-flex flex-column justify-content-center col-lg-7 col-md-12"
          style={{
            color: 'white',
            padding: '5rem',
          }}
        >
          <h1 className="pb-2">
            Welcome back to <b>FitInNature!</b>
          </h1>
          <p>
            Login to your account to continue exploring nature events. Add your favorite and planned
            events to your profile!
          </p>
          <p>
            {/* eslint-disable-next-line react/no-unescaped-entities */}
            Don't have an account?{' '}
            <a href="/signup" className="text-white fw-bold">
              Sign up here!
            </a>
          </p>

          <div className="d-flex justify-content-center my-3">
            <button onClick={() => navigate('/')} className="btn btn-light mt-3">
              <i className="fa-solid fa-arrow-left"></i> Return
            </button>
          </div>
        </div>

        {/* Right side */}
        <div
          className="d-flex flex-column justify-content-center col-lg-5 col-md-12"
          style={{
            backgroundColor: 'white',
            padding: '5rem',
          }}
        >
          {/* Login form */}
          <h1 className="text-center mb-4">Sign In</h1>

          <form onSubmit={handleLogin}>
            {/* Username input */}
            <label htmlFor="username" className="form-label">
              Username:
            </label>
            <input
              type="text"
              className="form-control mb-3"
              id="username"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              placeholder="Username"
            />

            {/* password input */}
            <label htmlFor="password" className="form-label">
              Password:
            </label>
            <input
              type="password"
              className="form-control mb-4"
              id="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Password"
            />

            {/* Extra options row */}
            <div className="d-flex justify-content-between">
              {/* Remember me checkbox */}
              <div className="form-check mb-5">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="remember"
                  value={remember}
                  onChange={(e) => setRemember(e.target.checked)} // toggle checkbox
                />
                <label htmlFor="remember" className="form-check-label">
                  Remember me
                </label>
              </div>

              {/* Forgot password link */}
              <div className="mb-4">
                <a href="/forgot_password" className="text-decoration-none">
                  Forgot password?
                </a>
              </div>
            </div>

            {/* Submit button */}
            <button type="submit" className="btn btn-primary btn-lg rounded-pill w-100">
              Login
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default LoginPage;
