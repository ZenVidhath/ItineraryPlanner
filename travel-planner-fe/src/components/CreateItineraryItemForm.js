// travel-planner-fe/src/components/CreateItineraryItemForm.js
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const activityTypes = ['flight', 'hotel', 'restaurant', 'attraction', 'transport', 'other'];

const CreateItineraryItemForm = ({ tripId, onItineraryItemCreated }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [location, setLocation] = useState('');
    const [activityType, setActivityType] = useState('other');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const { token } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        if (!title || !startTime) {
            setError('Title and Start Time are required.');
            setLoading(false);
            return;
        }

        if (endTime && new Date(startTime) > new Date(endTime)) {
            setError('Start time cannot be after end time.');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/trips/${tripId}/itineraries`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title,
                    description,
                    start_time: startTime,
                    end_time: endTime || null,
                    location,
                    activity_type: activityType,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to add itinerary item.');
            }

            setSuccess('Itinerary item added successfully!');
            // Clear form
            setTitle('');
            setDescription('');
            setStartTime('');
            setEndTime('');
            setLocation('');
            setActivityType('other');
            if (onItineraryItemCreated) {
                onItineraryItemCreated(); // Callback to refresh itinerary list
            }
        } catch (err) {
            console.error('Error adding itinerary item:', err);
            setError(err.message || 'An unexpected error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mt-6">
            <h3 className="text-xl font-semibold mb-4 text-blue-700">Add New Itinerary Item</h3>
            {error && <p className="text-red-500 mb-4">{error}</p>}
            {success && <p className="text-green-500 mb-4">{success}</p>}

            <div className="mb-4">
                <label htmlFor="itemTitle" className="block text-gray-700 text-sm font-bold mb-2">Title</label>
                <input
                    type="text"
                    id="itemTitle"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />
            </div>
            <div className="mb-4">
                <label htmlFor="itemDescription" className="block text-gray-700 text-sm font-bold mb-2">Description (Optional)</label>
                <textarea
                    id="itemDescription"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows="2"
                ></textarea>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                    <label htmlFor="itemStartTime" className="block text-gray-700 text-sm font-bold mb-2">Start Time</label>
                    <input
                        type="datetime-local"
                        id="itemStartTime"
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        required
                    />
                </div>
                <div>
                    <label htmlFor="itemEndTime" className="block text-gray-700 text-sm font-bold mb-2">End Time (Optional)</label>
                    <input
                        type="datetime-local"
                        id="itemEndTime"
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                    />
                </div>
            </div>
            <div className="mb-4">
                <label htmlFor="itemLocation" className="block text-gray-700 text-sm font-bold mb-2">Location (Optional)</label>
                <input
                    type="text"
                    id="itemLocation"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                />
            </div>
            <div className="mb-6">
                <label htmlFor="activityType" className="block text-gray-700 text-sm font-bold mb-2">Activity Type</label>
                <select
                    id="activityType"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    value={activityType}
                    onChange={(e) => setActivityType(e.target.value)}
                >
                    {activityTypes.map(type => (
                        <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
                    ))}
                </select>
            </div>
            <div className="flex items-center justify-end">
                <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline disabled:opacity-50"
                    disabled={loading}
                >
                    {loading ? 'Adding...' : 'Add Itinerary Item'}
                </button>
            </div>
        </form>
    );
};

export default CreateItineraryItemForm;