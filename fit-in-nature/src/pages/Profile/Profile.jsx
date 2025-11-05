import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../contexts/UserContext';
import { fetchWithAuth } from '../../api/getWithToken';

import BookmarksIcons from '../../components/BookmarksIcons/BookmarksIcons';
import LoadingIndicator from '../../components/Interactions';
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

export default ProfilePage;
