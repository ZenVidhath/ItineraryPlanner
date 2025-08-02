// travel-planner-fe/src/components/InviteMemberForm.js
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const InviteMemberForm = ({ tripId, onMemberAdded }) => {
    const [usernameOrEmail, setUsernameOrEmail] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const { token } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        if (!usernameOrEmail) {
            setError('Please enter a username or email to invite.');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/trips/${tripId}/members`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ usernameOrEmail }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to invite member.');
            }

            setSuccess(data.message); // Backend sends a message like "User added successfully!"
            setUsernameOrEmail('');
            if (onMemberAdded) {
                onMemberAdded(); // Callback to refresh trip details/members list in parent
            }
        } catch (err) {
            console.error('Error inviting member:', err);
            setError(err.message || 'An unexpected error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mt-6">
            <h3 className="text-xl font-semibold mb-4 text-blue-700">Invite New Member</h3>
            {error && <p className="text-red-500 mb-4">{error}</p>}
            {success && <p className="text-green-500 mb-4">{success}</p>}
            <div className="mb-4">
                <label htmlFor="inviteIdentifier" className="block text-gray-700 text-sm font-bold mb-2">
                    Username or Email
                </label>
                <input
                    type="text"
                    id="inviteIdentifier"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    value={usernameOrEmail}
                    onChange={(e) => setUsernameOrEmail(e.target.value)}
                    placeholder="Enter username or email"
                    required
                />
            </div>
            <div className="flex items-center justify-end">
                <button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline disabled:opacity-50"
                    disabled={loading}
                >
                    {loading ? 'Inviting...' : 'Invite Member'}
                </button>
            </div>
        </form>
    );
};

export default InviteMemberForm;