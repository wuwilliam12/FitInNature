import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";

// Return a user profile component
function ProfilePage() {
	const navigate = useNavigate();

	//Retrieve user profile data from backend (mock data for now)
	const savedEvents = [
		{ id: 1, name: "Hiking at Blue Ridge" },
		{ id: 2, name: "Bird Watching at Central Park" },
	];

	const [newPasskey, setNewPasskey] = useState("");

	// HANDLE SUBMISSION OF PASSKEY CHANGE HERE
	const handleSubmit = (e) => {
		e.preventDefault();

		// Handle passkey update logic here
	};

	const handleLogout = (e) => {
		e.preventDefault();
		// Handle logout logic here

		navigate("/login"); // Redirect to login page after logout
	};

	return (
		<>
			<Navigation user={true} />

			{/* Display user profile information here */}
			<h1>User Profile</h1>
			<p>Username: {}</p> {/* Placeholder for username */}
			<p>Passkey: {}</p> {/* Placeholder for passkey */}
			<button onClick={handleLogout}>Logout</button>

			{/* Saved events list */}
			<h2>Saved Events</h2>
			<ul>
				{savedEvents.map((event) => (
					<li key={event.id}>{event.name}</li>
				))}
			</ul>

			{/* Option to change passkey */}
			<p>Change passkey:</p>
			<form onSubmit={handleSubmit}>
				<input
					type="password"
					placeholder="New Passkey"
					value={newPasskey}
					onChange={(e) => setNewPasskey(e.target.value)}
				/>
				<button type="submit" className='btn btn-primary btn-lg rounded-pill'>Update Passkey</button>
			</form>

			<Footer />
		</>
	);
}

// Return a login page component
export function LoginPage() {
	const navigate = useNavigate();

	const [username, setUsername] = useState("");
	const [passkey, setPasskey] = useState("");

	// Handle form submission - CALL BACKEND HERE
	const handleSubmit = (e) => {
		e.preventDefault();

		// Call backend API to create user profile
		const userProfile = { username, passkey };
		console.log("Creating user profile:", userProfile);

		navigate("/profile"); // Redirect to profile page after login
	};

	return (
		<>
			<div
				style={{
					backgroundImage: 'linear-gradient(to right, #45faa0ff, #85d8f8ff)',
					height: '100vh',
					width: '100vw',
				}}
			>
        <div className="row">
          <div className="col-6">
						{/* Home Button */}
						<button
							onClick={() => navigate("/")}
						>
							<i className="fa-solid fa-arrow-left"></i>
						</button>

						{/* Welcome Text */}
            <h1>Welcome back!</h1>
            <p>Login to your account to continue exploring nature events. Add your favorite and planned events to your profile!</p>
						<p>Dont have an account? <a href="/signup">Sign up here!</a></p>
          </div>

          <div className="col-6 d-flex flex-column justify-content-center align-items-center">
            {/* Login Form */}
            <h1 className="text-center">Login</h1>
            <form onSubmit={handleSubmit} className="login-form">
              {/* Username input */}
              <label htmlFor="username" className="form-label">
                Username
              </label>
              <input
                type="text"
                className="form-control"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
              />

              {/* Passkey input */}
              <label htmlFor="passkey" className="form-label">
                Passkey
              </label>
              <input
                type="password"
                className="form-control"
                id="passkey"
                value={passkey}
                onChange={(e) => setPasskey(e.target.value)}
                placeholder="Passkey"
              />

              {/* Submit button */}
              <button
                type="submit"
                className='btn btn-primary btn-lg rounded-pill'
              >
                Login
              </button>
            </form>
          </div>
        </div>
      </div>
		</>
	);
}


// Return a user profile creation modal
export function SignUpPage() {
	const navigate = useNavigate();

	const [username, setUsername] = useState("");
	const [passkey, setPasskey] = useState("");

	// Handle form submission - CALL BACKEND HERE
	const handleSubmit = (e) => {
		e.preventDefault();

		// Call backend API to create user profile
		const userProfile = { username, passkey };
		console.log("Creating user profile:", userProfile);

		// Redirect to profile page after creation
		navigate("/profile");
	};

	return (
		<div>
			<h1>Create Your Profile</h1>
			<form onSubmit={handleSubmit} className="">
				{/* Username input */}
				<label htmlFor="username" className="form-label">
					Username
				</label>
				<input
					type="text"
					className="form-control"
					id="username"
					value={username}
					onChange={(e) => setUsername(e.target.value)}
					placeholder="Username"
				/>

				{/* Passkey input */}
				<label htmlFor="passkey" className="form-label">
					Passkey
				</label>
				<input
					type="password"
					className="form-control"
					id="passkey"
					value={passkey}
					onChange={(e) => setPasskey(e.target.value)}
					placeholder="Passkey"
				/>

				{/* Submit button */}
				<button
					type="submit"
					className='btn btn-primary btn-lg rounded-pill'
				>
					Create Profile
				</button>
			</form>

			<p onClick={() => navigate("/login")}>Go back to sign in</p>
		</div>
	);
}

// Return a modal of user saved events list
export function SavedEvents() {
	return (
		<div>
			<h1>Your Saved Events:</h1>
		</div>
	);
}

export default ProfilePage;