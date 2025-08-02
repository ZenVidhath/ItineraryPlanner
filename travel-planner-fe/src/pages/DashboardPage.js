// travel-planner-fe/src/pages/DashboardPage.js
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import CreateTripForm from '../components/CreateTripForm';
import { Link } from 'react-router-dom'; // For linking to trip details

const DashboardPage = () => {
    const { user, token, isAuthenticated } = useAuth();
    const [trips, setTrips] = useState([]);
    const [loadingTrips, setLoadingTrips] = useState(true);
    const [errorTrips, setErrorTrips] = useState('');

    // Function to fetch trips, wrapped in useCallback for efficiency
    const fetchTrips = useCallback(async () => {
        if (!isAuthenticated || !token) {
            setLoadingTrips(false);
            return;
        }
        setErrorTrips('');
        setLoadingTrips(true);
        try {
            const response = await fetch('http://localhost:5000/api/trips', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch trips.');
            }

            setTrips(data);
        } catch (err) {
            console.error('Error fetching trips:', err);
            setErrorTrips(err.message || 'Could not load your trips.');
        } finally {
            setLoadingTrips(false);
        }
    }, [isAuthenticated, token]); // Dependencies for useCallback

    // Fetch trips on component mount or when auth state/token changes
    useEffect(() => {
        fetchTrips();
    }, [fetchTrips]); // Depend on fetchTrips, which itself depends on isAuthenticated and token

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    return (
        <div className="p-4">
            <h1 className="text-4xl font-bold text-blue-700 mb-6">
                Welcome to your Dashboard, {user?.username}!
            </h1>

            <CreateTripForm onTripCreated={fetchTrips} /> {/* Pass callback to refresh list */}

            <h2 className="text-3xl font-bold text-gray-800 mb-5">My Trips</h2>
            {loadingTrips && <p className="text-center text-gray-600">Loading trips...</p>}
            {errorTrips && <p className="text-red-500 text-center">{errorTrips}</p>}
            {!loadingTrips && trips.length === 0 && !errorTrips && (
                <p className="text-gray-600 text-center">You haven't created or joined any trips yet. Create one above!</p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {trips.map((trip) => (
                    <div key={trip.id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
                        <Link to={`/trip/${trip.id}`} className="block"> {/* Link to individual trip page */}
                            <h3 className="text-xl font-semibold text-blue-600 mb-2">{trip.name}</h3>
                            <p className="text-gray-600 text-sm mb-2">{trip.description}</p>
                            <p className="text-gray-500 text-xs">
                                {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
                            </p>
                            <p className="text-gray-500 text-xs mt-1">Status: <span className="font-medium capitalize">{trip.status}</span></p>
                            <p className="text-gray-500 text-xs">Created by: {trip.creator_username}</p>
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DashboardPage;