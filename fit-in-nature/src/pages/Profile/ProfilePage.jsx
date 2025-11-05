import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../contexts/UserContext';
import { fetchWithAuth } from '../../api/getWithToken';

import LoadingIndicator from '../components/Interactions';
import toast from 'react-hot-toast';

// Return a user profile component
function ProfilePage() {
  const navigate = useNavigate();

  // Retrieve user profile data from context
  const { user, loading } = useUser();
  const { logout } = useUser();

  // Retrieve saved and attended events from backend
  // temp until backend
  const baseUrl =
    process.env.NODE_ENV === 'production'
      ? 'https://cs373-backend.fitinnature.me'
      : 'http://localhost:8080';

  const [savedEvents, setSavedEvents] = useState([]);
  const [attendedEvents, setAttendedEvents] = useState([]);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    const fetchUserEventsReviews = async () => {
      try {
        const [savedRes, attendedRes, reviewsRes] = await Promise.all([
          fetchWithAuth(`${baseUrl}/auth/me/bookmarked_events`),
          fetchWithAuth(`${baseUrl}/auth/me/attended_events`),
          fetchWithAuth(`${baseUrl}/auth/me/reviews`),
        ]);

        if (!savedRes.ok || !attendedRes.ok || !reviewsRes.ok) {
          throw new Error('Failed to fetch user data');
        }

        const savedData = await savedRes.json();
        const attendedData = await attendedRes.json();
        const reviewsData = await reviewsRes.json();

        setSavedEvents(savedData.bookmarked_events || []);
        setAttendedEvents(attendedData.attended_events || []);
        setReviews(reviewsData.reviews || []);
      } catch (err) {
        console.error('Error fetching user events:', err);
      }
    };

    fetchUserEventsReviews();
  }, [baseUrl]);

  const [newPassword, setNewPassword] = useState('');

  // Handle password change submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Call backend API to change password
    console.log('Changing password for user:', user.username);

    try {
      const res = await fetch(`${baseUrl}/auth/change_password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user.username, newPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error('Change password failed: ' + (json.error || 'Unknown error'));
        throw new Error(json.error || 'Change password failed');
      }

      toast.success('Password changed successfully!');
    } catch (err) {
      console.error('Error changing password', err);
    }
  };

  // Handle user logout from profile page
  const handleLogout = (e) => {
    e.preventDefault();

    console.log('Logging out user:', user.username);
    logout();

    toast.success('Logged out successfully.');
    navigate('/login'); // Redirect to login page after logout
  };

  if (loading) return <LoadingIndicator text="Loading user..." />;

  if (!user) {
    toast.error('You must be logged in to view your profile.');
    navigate('/login');
  }

  return (
    <>
      {/* added div to prevent footer from floating */}
      <div className="d-flex flex-column min-vh-100">
        <div className="profile-header position-relative flex-grow-1">
          {/* Header Image */}
          <div
            className="cover-photo"
            style={{
              height: '250px',
              backgroundImage:
                "url('https://media.istockphoto.com/id/517188688/photo/mountain-landscape.jpg?s=1024x1024&w=0&k=20&c=z8_rWaI8x4zApNEEG9DnWlGXyDIXe-OmsAyQ5fGPVV8=')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          ></div>

          {/* Profile Card */}
          <div
            className="container position-relative"
            style={{ marginTop: '-150px' }} // overlap effect
          >
            <div className="row p-4">
              {/* Left Column - User Info */}
              <div className="col-md-4 mb-4">
                <div className="card shadow-lg border-0">
                  <div className="card-body text-center">
                    {/* Profile picture */}
                    <img
                      src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"
                      alt="Profile"
                      className="rounded-circle mb-3"
                      style={{
                        width: '120px',
                        height: '120px',
                        objectFit: 'cover',
                        border: '4px solid white',
                        marginTop: '-60px',
                      }}
                    />
                    <h3 className="mb-2">Your Profile</h3>
                    <p className="text-muted">Username: {user.username}</p>
                    <p className="text-muted">Member since: {user.created_at}</p>

                    <button
                      onClick={handleLogout}
                      className="btn btn-outline-danger btn-sm rounded-pill mt-2"
                    >
                      Logout
                    </button>

                    {/* Update password section */}
                    <div className="mt-4 text-start">
                      <p className="fw-semibold">Need to change profile information?</p>
                      <form onSubmit={handleSubmit} className="d-flex flex-column gap-2">
                        <input
                          type="password"
                          placeholder="New password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="form-control"
                        />
                        <button type="submit" className="btn btn-primary btn-sm rounded-pill">
                          Update password
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stat Cards */}
              <div className="col-md-8 pt-5">
                <div className="row g-3 pt-5">
                  <div className="col-lg-4">
                    <div className="card text-center shadow-sm border-0 p-3 rounded-4">
                      <h5 className="fw-bold mb-1">{savedEvents.length}</h5>
                      <p className="text-muted small mb-0">Saved Events</p>
                    </div>
                  </div>

                  <div className="col-lg-4">
                    <div className="card text-center shadow-sm border-0 p-3 rounded-4">
                      <h5 className="fw-bold mb-1">{attendedEvents.length}</h5>
                      <p className="text-muted small mb-0">Events Attended</p>
                    </div>
                  </div>

                  <div className="col-lg-4">
                    <div className="card text-center shadow-sm border-0 p-3 rounded-4">
                      <h5 className="fw-bold mb-1">{reviews.length}</h5>
                      <p className="text-muted small mb-0">Total Reviews</p>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="col-12">
                    <div className="card shadow-sm border-0 rounded-4 p-4 mt-2">
                      <h5 className="fw-bold mb-3">Summary</h5>
                      <p className="text-muted mb-0">
                        You are doing a great job at staying active and exploring the outdoors! So
                        far you have attended {attendedEvents.length} events, and you plan on
                        possibly attending {savedEvents.length} more events! Keep up the good work!
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Saved Events */}
            <div className="row py-5">
              <h4 className="mb-3">Saved Events:</h4>
              <div className="d-flex overflow-auto py-3" style={{ gap: '1.5rem' }}>
                {savedEvents.map((event) => (
                  <div
                    key={event.event_id}
                    className="flex-shrink-0"
                    style={{ minWidth: '250px', maxWidth: '350px' }}
                  >
                    <div className="card h-100 shadow-sm border-0">
                      <div className="card-body d-flex flex-column">
                        <h5 className="card-title row">
                          <div className="col-9">
                            <strong>Name:</strong> {event.name}
                          </div>
                          <div className="col-3 d-flex justify-content-end">
                            <BookmarksIcons eventId={event.event_id} />
                          </div>
                        </h5>
                        <ul className="list-unstyled">
                          <li>
                            <strong>Type:</strong> {event.type || 'N/A'}
                          </li>
                          <li>
                            <strong>Date:</strong> {event.date || 'TBD'}
                          </li>
                          <li>
                            <strong>Location:</strong> {event.location || 'N/A'}
                          </li>
                          <li>
                            <strong>Cost:</strong> {event.cost || 'Free'}
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Attended Events */}
            <div className="row py-5">
              <h4 className="mb-3">Attended Events:</h4>
              <div className="d-flex overflow-auto py-3" style={{ gap: '1.5rem' }}>
                {attendedEvents.map((event) => (
                  <div
                    key={event.id}
                    className="flex-shrink-0"
                    style={{ minWidth: '250px', maxWidth: '350px' }}
                  >
                    <div className="card h-100 shadow-sm border-0">
                      <div className="card-body d-flex flex-column">
                        <h5 className="card-title row">
                          <div className="col-9">
                            <strong>Name:</strong> {event.name}
                          </div>
                          <div className="col-3 d-flex justify-content-end">
                            <BookmarksIcons eventId={event.event_id} />
                          </div>
                        </h5>
                        <ul className="list-unstyled">
                          <li>
                            <strong>Type:</strong> {event.type || 'N/A'}
                          </li>
                          <li>
                            <strong>Date:</strong> {event.date || 'TBD'}
                          </li>
                          <li>
                            <strong>Location:</strong> {event.location || 'N/A'}
                          </li>
                          <li>
                            <strong>Cost:</strong> {event.cost || 'Free'}
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Return a login page component
export function LoginPage() {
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

export function ForgotPassword() {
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

// Return a user profile creation modal
export function SignUpPage() {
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

// Returns bookmark/attended events icons
export function BookmarksIcons({ eventId }) {
  const { user } = useUser();

  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isAttended, setIsAttended] = useState(false);

  // Get Bookmarked/attended status from backend here
  useEffect(() => {
    const fetchStatus = async () => {
      if (!user) return; // only run if logged in

      const baseUrl =
        process.env.NODE_ENV === 'production'
          ? 'https://cs373-backend.fitinnature.me'
          : 'http://localhost:8080';

      try {
        const [bookmarkedRes, attendedRes] = await Promise.all([
          fetchWithAuth(`${baseUrl}/auth/me/bookmarked_events`),
          fetchWithAuth(`${baseUrl}/auth/me/attended_events`),
        ]);

        const bookmarkedData = await bookmarkedRes.json();
        const attendedData = await attendedRes.json();

        const bookmarks = bookmarkedData.bookmarked_events?.map((b) => b.event_id) || [];
        const attendances = attendedData.attended_events?.map((a) => a.event_id) || [];

        setIsBookmarked(bookmarks.includes(eventId));
        setIsAttended(attendances.includes(eventId));
      } catch (err) {
        console.error('Failed to fetch user event status:', err);
      }
    };
    fetchStatus();
  }, [eventId, user]);

  // Handlers to toggle state
  const toggleBookmarked = async () => {
    const baseUrl =
      process.env.NODE_ENV === 'production'
        ? 'https://cs373-backend.fitinnature.me'
        : 'http://localhost:8080';

    try {
      const method = isBookmarked ? 'DELETE' : 'POST';
      const res = await fetchWithAuth(`${baseUrl}/auth/me/activities_events/${eventId}/bookmark`, {
        method,
      });
      if (res.ok) {
        toast.success(`Event ${isBookmarked ? 'removed from' : 'added to'} bookmarks`);
        setIsBookmarked(!isBookmarked);
      } else {
        toast.error('Failed to toggle bookmark');
        console.error('Failed to toggle bookmark:', await res.text());
      }
    } catch (err) {
      console.error('Failed to toggle bookmark status:', err);
    }
  };

  const toggleAttended = async () => {
    const baseUrl =
      process.env.NODE_ENV === 'production'
        ? 'https://cs373-backend.fitinnature.me'
        : 'http://localhost:8080';

    try {
      const method = isAttended ? 'DELETE' : 'POST';
      const res = await fetchWithAuth(`${baseUrl}/auth/me/activities_events/${eventId}/attend`, {
        method,
      });
      if (res.ok) {
        toast.success(`Event marked as ${isAttended ? 'not attended' : 'attended'}`);
        setIsAttended(!isAttended);
      } else {
        toast.error('Failed to toggle attended status');
        console.error('Failed to toggle attended:', await res.text());
      }
    } catch (err) {
      console.error('Failed to toggle attended status:', err);
    }
  };

  return (
    <>
      {user && ( // Hide if not logged in
        <div className="d-flex gap-3 p-2">
          {/* Bookmark icon */}
          <i
            role="button"
            tabIndex={0}
            className={`fa-${isBookmarked ? 'solid' : 'regular'} fa-bookmark text-primary fs-5`}
            style={{ cursor: 'pointer' }}
            title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Event'}
            onClick={toggleBookmarked}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleBookmarked();
              }
            }}
          ></i>

          {/* Attended icon */}
          <i
            role="button"
            tabIndex={0}
            className={`fa-${isAttended ? 'solid' : 'regular'} fa-circle-check text-success fs-5`}
            style={{ cursor: 'pointer' }}
            title={isAttended ? 'Unmark Attended' : 'Mark as Attended'}
            onClick={toggleAttended}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleAttended();
              }
            }}
          ></i>
        </div>
      )}
    </>
  );
}

export default ProfilePage;
