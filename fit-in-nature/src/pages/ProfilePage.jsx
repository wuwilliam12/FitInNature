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


		// add username and newPasskey for remember me functionality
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
				className="row g-0"
				style={{
					minHeight: "100vh",
					width: "100vw",
					backgroundImage: "linear-gradient(to right, #05b448ff, #0d6efdff)",
				}}
			>
				{/* Left side */}
				<div
					className="d-flex flex-column justify-content-center col-lg-7 col-md-12"
					style={{
						color: "white",
						padding: "5rem",
					}}
				>
					<h1 className="pb-2">Welcome back to <b>FitInNature!</b></h1>
					<p>
						Login to your account to continue exploring nature events. Add your
						favorite and planned events to your profile!
					</p>
					<p>
						Don't have an account? <a href="/signup" className="text-white fw-bold">Sign up here!</a>
					</p>

					<div className="d-flex justify-content-center my-3">
						<button
							//make return button go back if possible, else go to home
							onClick={() => window.history.length > 1 ? navigate(-1) : navigate("/")}
							className="btn btn-light mt-3"
						>
							<i className="fa-solid fa-arrow-left"></i> Return
						</button>
					</div>
				</div>

				{/* Right side */}
				<div
					className="d-flex flex-column justify-content-center col-lg-5 col-md-12"
					style={{
						backgroundColor: "white",
						padding: "5rem",
					}}
				>
					{/* Login form */}
					<h1 className="text-center mb-4">Sign In</h1>

					<form onSubmit={handleSubmit}>
						{/* Username input */}
						<label htmlFor="username" className="form-label">
							Username:
						</label>
						<input
							type="text"
							className="form-control mb-3"
							id="username"
							value={username}
							onChange={(e) => setUsername(e.target.value)}
							placeholder="Username"
						/>

						{/* Passkey input */}
						<label htmlFor="passkey" className="form-label">
							Passkey:
						</label>
						<input
							type="password"
							className="form-control mb-4"
							id="passkey"
							value={passkey}
							onChange={(e) => setPasskey(e.target.value)}
							placeholder="Passkey"
						/>

						{/* Extra options row */}
							<div className="d-flex justify-content-between">
							{/* Remember me checkbox */}
							<div className="form-check mb-5">
								<input
									type="checkbox"
									className="form-check-input"
									id="rememberMe"
								/>
								<label htmlFor="rememberMe" className="form-check-label">
									Remember me
								</label>
							</div>

							{/* Forgot password link */}
							<div className="mb-4">
								<a href="/forgot_password" className="text-decoration-none">
									Forgot passkey?
								</a>
							</div>
						</div>

						{/* Submit button */}
						<button
							type="submit"
							className="btn btn-primary btn-lg rounded-pill w-100"
						>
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

	const [username, setUsername] = useState("");
	const [newPasskey, setNewPasskey] = useState("");

	// Handle form submission - CALL BACKEND HERE
	const handleSubmit = (e) => {
		e.preventDefault();
		// Call backend API to create user profile
		const userProfile = { username, newPasskey };
		console.log("Creating user profile:", userProfile);


		navigate("/profile"); // Redirect to profile page after creation
	}

	return (
		<>
			<div>
				<h1>Forgot Password Page</h1>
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
					className="form-control "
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

			<div className="d-flex justify-content-center my-3">
				<button
					//make return button go back if possible, else go to home
					onClick={() => navigate("/login")}
					className="btn btn-light mt-3"
				>
					<i className="fa-solid fa-arrow-left"></i> Return
				</button>
			</div>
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