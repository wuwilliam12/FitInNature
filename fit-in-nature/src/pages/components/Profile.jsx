import React from 'react';

// Return a user profile component
function Profile() {
	return (
		<div>
      <h1>User Profile</h1>
		</div>
	);
}

// Return a login page to it
export function LoginPage() {
	return (
		<>
			<div
				style={{
					backgroundImage: 'linear-gradient(to right, #45faa0ff, #85d8f8ff)',
					height: '100vh',
					width: '100vw',
				}}
			>

				{/* Login Form */}
				<form>
					{/* Username input */}
					<label htmlFor="username" className="form-label">
						Username
					</label>
					<input
						type="text"
						className="form-control"
						id="username"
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
		</>
	);
}

// Return a user profile creation modal
export function MakeProfile() {
	return (
		<div>
			<h1>Create Your Profile</h1>
			<form>
				{/* Username input */}
				<label htmlFor="username" className="form-label">
					Username
				</label>
				<input
					type="text"
					className="form-control"
					id="username"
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

export default Profile;