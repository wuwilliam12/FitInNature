import React, { useEffect, useState } from 'react';
import { useUser } from '../../contexts/UserContext';
import { fetchWithAuth } from '../../api/getWithToken';

import toast from 'react-hot-toast';

// Returns bookmark/attended events icons
function BookmarksIcons({ eventId }) {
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

export default BookmarksIcons;
