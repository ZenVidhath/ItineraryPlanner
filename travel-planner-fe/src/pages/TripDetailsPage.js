import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import InviteMemberForm from '../components/InviteMemberForm';
import CreateItineraryItemForm from '../components/CreateItineraryItemForm';
import CreateTaskForm from '../components/CreateTaskForm';
import MessageList from '../components/MessageList';
import MessageInput from '../components/MessageInput';

const TripDetailsPage = () => {
    const { id: tripId } = useParams();
    const navigate = useNavigate();
    const { token, isAuthenticated, user, logout } = useAuth();

    const [trip, setTrip] = useState(null);
    const [members, setMembers] = useState([]);
    const [itineraryItems, setItineraryItems] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Helper for fetching data from API
    const fetchData = useCallback(async (url, errorMessage, isAuthRequired = true, method = 'GET', body = null) => {
        if (isAuthRequired && (!isAuthenticated || !token)) {
            navigate('/login');
            return null;
        }

        try {
            const headers = isAuthRequired ? { 'Authorization': `Bearer ${token}` } : {};
            if (body) {
                headers['Content-Type'] = 'application/json';
            }

            const response = await fetch(url, {
                method,
                headers,
                body: body ? JSON.stringify(body) : null
            });

            if (response.status === 401 && isAuthRequired) {
                // Keep this error log as it's critical for debugging authentication issues,
                // but it should not cause repetitive scrolling.
                console.error('Unauthorized access. Token might be expired or invalid. Logging out.');
                logout();
                navigate('/login');
                return null;
            }

            const data = await response.json();
            if (!response.ok) {
                // Keep this error log as it's critical for debugging API errors,
                // but it should not cause repetitive scrolling.
                console.error(errorMessage, data.message);
                throw new Error(data.message || errorMessage);
            }
            return data;
        } catch (err) {
            // Keep this error log as it's critical for debugging fetch errors,
            // but it should not cause repetitive scrolling.
            console.error(errorMessage, err);
            setError(err.message || errorMessage);
            return null;
        }
    }, [isAuthenticated, token, navigate, logout]);

    const fetchTripDetails = useCallback(async () => {
        setLoading(true);
        setError('');
        const data = await fetchData(`http://localhost:5000/api/trips/${tripId}`, 'Failed to fetch trip details.');
        if (data) {
            setTrip(data);
        } else {
            setTrip(null);
            setMembers([]);
            setItineraryItems([]);
            setTasks([]);
            setMessages([]);
        }
        setLoading(false);
    }, [fetchData, tripId]);

    const fetchTripMembers = useCallback(async () => {
        const data = await fetchData(`http://localhost:5000/api/trips/${tripId}/members`, 'Failed to fetch trip members.');
        if (data) setMembers(data);
        else setMembers([]);
    }, [fetchData, tripId]);

    const fetchItineraryItems = useCallback(async () => {
        const itemsData = await fetchData(`http://localhost:5000/api/trips/${tripId}/itineraries`, 'Failed to fetch itinerary items.');
        if (itemsData) {
            setItineraryItems(itemsData);
        } else {
            setItineraryItems([]);
        }
    }, [fetchData, tripId]);

    const fetchTasks = useCallback(async () => {
        const tasksData = await fetchData(`http://localhost:5000/api/trips/${tripId}/tasks`, 'Failed to fetch tasks.');
        if (tasksData) {
            setTasks(tasksData);
        } else {
            setTasks([]);
        }
    }, [fetchData, tripId]);

    const fetchMessages = useCallback(async () => {
        const messagesData = await fetchData(`http://localhost:5000/api/trips/${tripId}/messages`, 'Failed to fetch messages.');
        if (messagesData) {
            setMessages(messagesData);
        } else {
            setMessages([]);
        }
    }, [fetchData, tripId]);


    useEffect(() => {
        if (isAuthenticated && tripId) {
            fetchTripDetails();
            fetchTripMembers();
            fetchItineraryItems();
            fetchTasks();
            fetchMessages();

            const messagePollingInterval = setInterval(() => {
                fetchMessages();
            }, 5000); // Poll every 5 seconds

            return () => clearInterval(messagePollingInterval); // Clean up on unmount
        } else if (!isAuthenticated) {
            navigate('/login');
        }
    }, [isAuthenticated, tripId, navigate, fetchTripDetails, fetchTripMembers, fetchItineraryItems, fetchTasks, fetchMessages, user]);


    const handleUpdateTaskStatus = async (taskId, currentStatus) => {
        const statusCycle = ['pending', 'in_progress', 'completed', 'cancelled'];
        const currentIndex = statusCycle.indexOf(currentStatus);
        const newStatus = statusCycle[(currentIndex + 1) % statusCycle.length];

        try {
            const data = await fetchData(
                `http://localhost:5000/api/trips/${tripId}/tasks/${taskId}`,
                'Failed to update task status.',
                true,
                'PUT',
                { status: newStatus }
            );

            if (data) {
                alert(data.message || `Task status updated to ${newStatus}!`);
                fetchTasks();
            }
        } catch (err) {
            console.error('Error updating task status:', err); // Error log, not repetitive scroll-causing debug log
            setError('Server error. Could not update task status.');
        }
    };

    const handleDeleteTask = async (taskId) => {
        if (!window.confirm('Are you sure you want to delete this task? This action cannot be undone.')) {
            return;
        }
        try {
            const data = await fetchData(
                `http://localhost:5000/api/trips/${tripId}/tasks/${taskId}`,
                'Failed to delete task.',
                true,
                'DELETE'
            );

            if (data) {
                alert(data.message || 'Task deleted successfully!');
                fetchTasks();
            }
        } catch (err) {
            console.error('Error deleting task:', err); // Error log, not repetitive scroll-causing debug log
            setError('Server error. Could not delete task.');
        }
    };


    const handleUpdateItineraryItemStatus = async (itemId, currentStatus) => {
        const statusCycle = ['pending', 'in_progress', 'completed', 'cancelled'];
        const currentIndex = statusCycle.indexOf(currentStatus);
        const newStatus = statusCycle[(currentIndex + 1) % statusCycle.length];

        try {
            const data = await fetchData(
                `http://localhost:5000/api/trips/${tripId}/itineraries/${itemId}`,
                'Failed to update itinerary item status.',
                true,
                'PUT',
                { status: newStatus }
            );

            if (data) {
                alert(data.message || `Itinerary item status updated to ${newStatus}!`);
                fetchItineraryItems();
                fetchTripDetails();
            }
        } catch (err) {
            console.error('Error updating itinerary item status:', err); // Error log, not repetitive scroll-causing debug log
            setError('Server error. Could not update itinerary item status.');
        }
    };

    const handleDeleteItineraryItem = async (itemId) => {
        if (!window.confirm('Are you sure you want to delete this itinerary item? This action cannot be undone.')) {
            return;
        }
        try {
            const data = await fetchData(
                `http://localhost:5000/api/trips/${tripId}/itineraries/${itemId}`,
                'Failed to delete itinerary item.',
                true,
                'DELETE'
            );

            if (data) {
                alert(data.message || 'Itinerary item deleted successfully!');
                fetchItineraryItems();
                fetchTripDetails();
            }
        } catch (err) {
            console.error('Error deleting itinerary item:', err); // Error log, not repetitive scroll-causing debug log
            setError('Server error. Could not delete itinerary item.');
        }
    };


    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    const formatDateTime = (dateTimeString) => {
        if (!dateTimeString) return 'N/A';
        const date = new Date(dateTimeString);
        if (isNaN(date.getTime())) {
            const [datePart, timePart] = dateTimeString.split('T');
            if (datePart && timePart) {
                const [year, month, day] = datePart.split('-');
                const [hour, minute, second] = timePart.split('.')[0].split(':');
                const parsedDate = new Date(year, month - 1, day, hour, minute, second);
                if (!isNaN(parsedDate.getTime())) return parsedDate.toLocaleString();
            }
            return dateTimeString;
        }
        const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return date.toLocaleDateString(undefined, options);
    };


    if (loading) {
        return <div className="flex justify-center items-center min-h-screen bg-gray-100"><div className="text-xl text-gray-700">Loading trip details...</div></div>;
    }

    if (error) {
        return <div className="flex justify-center items-center min-h-screen bg-gray-100"><div className="text-xl text-red-600">{error}</div></div>;
    }

    if (!trip) {
        return <div className="flex justify-center items-center min-h-screen bg-gray-100"><div className="text-xl text-gray-600">Trip data could not be loaded or trip not found.</div></div>;
    }

    const canInteractWithTask = (task) => {
        if (!user || !trip) return false;
        const currentUserId = Number(user.id);
        const taskAssigneeId = Number(task.assigned_to_user_id);
        const tripCreatorId = Number(trip.creator_id);
        return currentUserId === taskAssigneeId || currentUserId === tripCreatorId;
    };

    const canModifyItineraryItem = () => {
        if (!user || !trip) return false;
        const currentUserId = Number(user.id);
        const tripCreatorId = Number(trip.creator_id);
        return currentUserId === tripCreatorId;
    };


    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'text-green-600';
            case 'in_progress': return 'text-blue-600';
            case 'cancelled': return 'text-red-600';
            case 'pending':
            default: return 'text-yellow-600';
        }
    };

    const getButtonColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-600 hover:bg-green-700';
            case 'in_progress': return 'bg-blue-500 hover:bg-blue-600';
            case 'pending':
            default: return 'bg-yellow-500 hover:bg-yellow-600';
        }
    };


    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6 md:p-10">
            <div className="max-w-7xl mx-auto">
                {/* Trip Header */}
                <div className="bg-white p-6 rounded-xl shadow-lg mb-8">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-blue-800 mb-2">
                        {trip?.name}
                    </h1>
                    <p className="text-gray-700 text-lg md:text-xl mb-3">{trip?.description}</p>
                    <p className="text-gray-600 text-sm md:text-base">
                        <span className="font-semibold text-gray-800">Dates:</span> {formatDate(trip?.start_date)} - {formatDate(trip?.end_date)}
                        <span className="mx-2 text-gray-400">|</span>
                        <span className="font-semibold text-gray-800">Status:</span> <span className={`font-medium capitalize ${getStatusColor(trip?.status)}`}>{trip?.status?.replace(/_/g, ' ')}</span>
                        <span className="mx-2 text-gray-400">|</span>
                        <span className="font-semibold text-gray-800">Created by:</span> {trip?.creator_username}
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Itinerary Column */}
                    <div className="lg:col-span-1">
                        <h2 className="text-3xl font-bold text-gray-800 mb-5">Itinerary</h2>
                        <div className="bg-white p-6 rounded-xl shadow-lg mb-6 max-h-[600px] overflow-y-auto custom-scrollbar">
                            {itineraryItems.length === 0 ? (
                                <p className="text-gray-500 italic text-center py-4">No itinerary items planned yet.</p>
                            ) : (
                                <ul className="divide-y divide-gray-200">
                                    {itineraryItems.map((item, index) => {
                                        const canModify = canModifyItineraryItem();
                                        return (
                                            <li key={item.id} className={`py-4 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 transition-colors duration-200 rounded-md px-2 -mx-2`}>
                                                <h4 className="font-semibold text-lg text-gray-900">{item.title}</h4>
                                                <p className="text-sm text-gray-700 mt-1">{item.description}</p>
                                                <p className="text-xs text-gray-600 mt-1">
                                                    <span className="font-medium capitalize text-blue-700">{item.activity_type}</span> | {formatDateTime(item.start_time)}
                                                    {item.end_time && ` - ${formatDateTime(item.end_time)}`}
                                                </p>
                                                {item.location && <p className="text-xs text-gray-600">Location: <span className="font-medium">{item.location}</span></p>}
                                                <p className="text-xs text-gray-600">Status:
                                                    <span className={`font-semibold ml-1 capitalize ${getStatusColor(item.status)}`}>
                                                        {item.status?.replace(/_/g, ' ')}
                                                    </span>
                                                </p>

                                                {canModify && (
                                                    <div className="mt-3 flex space-x-2">
                                                        <button
                                                            onClick={() => handleUpdateItineraryItemStatus(item.id, item.status)}
                                                            className={`py-1.5 px-4 rounded-md text-white text-sm font-medium transition-all duration-200
                                                                ${getButtonColor(item.status)} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
                                                        >
                                                            Next Status
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteItineraryItem(item.id)}
                                                            className="py-1.5 px-4 rounded-md bg-red-500 text-white text-sm font-medium
                                                                hover:bg-red-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                        {canModifyItineraryItem() && (
                            <div className="bg-white p-6 rounded-xl shadow-lg mt-6">
                                <h3 className="text-xl font-semibold text-gray-800 mb-4">Add New Itinerary Item</h3>
                                <CreateItineraryItemForm tripId={tripId} onItineraryItemCreated={fetchItineraryItems} />
                            </div>
                        )}
                    </div>

                    {/* Middle Column for Tasks */}
                    <div className="lg:col-span-1">
                        <h2 className="text-3xl font-bold text-gray-800 mb-5">Trip Tasks</h2>
                        {members.some(m => Number(m.id) === Number(user?.id)) && (
                            <div className="bg-white p-6 rounded-xl shadow-lg mb-6">
                                <h3 className="text-xl font-semibold text-gray-800 mb-4">Create New Task</h3>
                                <CreateTaskForm tripId={tripId} members={members} onTaskCreated={fetchTasks} />
                            </div>
                        )}
                        <div className="bg-white p-6 rounded-xl shadow-lg max-h-[600px] overflow-y-auto custom-scrollbar">
                            {tasks.length === 0 ? (
                                <p className="text-gray-500 italic text-center py-4">No tasks added yet for this trip.</p>
                            ) : (
                                <ul className="divide-y divide-gray-200">
                                    {tasks.map((task, index) => {
                                        const canModify = canInteractWithTask(task);
                                        return (
                                            <li key={task.id} className={`py-4 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 transition-colors duration-200 rounded-md px-2 -mx-2`}>
                                                <p className="font-medium text-gray-900 text-lg">{task.description}</p>
                                                <p className="text-sm text-gray-600 mt-1">Status:
                                                    <span className={`font-semibold ml-1 capitalize ${getStatusColor(task.status)}`}>
                                                        {task.status?.replace(/_/g, ' ')}
                                                    </span>
                                                </p>
                                                {task.assigned_to_username && <p className="text-xs text-gray-600">Assigned To: <span className="font-medium">{task.assigned_to_username}</span></p>}
                                                {task.due_date && <p className="text-xs text-gray-600">Due: <span className="font-medium">{formatDate(task.due_date)}</span></p>}
                                                <p className="text-xs text-gray-600">Created: <span className="font-medium">{formatDateTime(task.created_at)}</span></p>
                                                {canModify && (
                                                    <div className="mt-3 flex space-x-2">
                                                        <button
                                                            onClick={() => handleUpdateTaskStatus(task.id, task.status)}
                                                            className={`py-1.5 px-4 rounded-md text-white text-sm font-medium transition-all duration-200
                                                                ${getButtonColor(task.status)} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
                                                        >
                                                            Next Status
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteTask(task.id)}
                                                            className="py-1.5 px-4 rounded-md bg-red-500 text-white text-sm font-medium
                                                                hover:bg-red-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </div>

                    {/* Right Column for Members & Chat */}
                    <div className="lg:col-span-1">
                        <h2 className="text-3xl font-bold text-gray-800 mb-5">Trip Members</h2>
                        <div className="bg-white p-6 rounded-xl shadow-lg mb-6 max-h-[300px] overflow-y-auto custom-scrollbar">
                            {members.length === 0 ? (
                                <p className="text-gray-500 italic text-center py-4">No members found for this trip.</p>
                            ) : (
                                <ul className="divide-y divide-gray-200">
                                    {members.map((member, index) => (
                                        <li key={member.id} className={`py-3 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 transition-colors duration-200 rounded-md px-2 -mx-2`}>
                                            <span className="font-medium text-gray-900">{member.username}</span> (<span className="text-gray-700">{member.email}</span>)
                                            {Number(member.id) === Number(trip?.creator_id) && <span className="ml-2 text-blue-600 text-xs font-semibold px-2 py-0.5 bg-blue-100 rounded-full">Creator</span>}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                        {canModifyItineraryItem() && (
                            <div className="bg-white p-6 rounded-xl shadow-lg mt-6">
                                <h3 className="text-xl font-semibold text-gray-800 mb-4">Invite New Member</h3>
                                <InviteMemberForm tripId={tripId} onMemberAdded={fetchTripMembers} />
                            </div>
                        )}

                        <h2 className="text-3xl font-bold text-gray-800 mt-8 mb-5">Trip Chat</h2>
                        <div className="bg-white p-6 rounded-xl shadow-lg flex flex-col h-[500px]">
                            {user ? (
                                <MessageList messages={messages} currentUserId={user.id} />
                            ) : (
                                <p className="text-gray-500 text-center flex-grow flex items-center justify-center">Loading user data for chat...</p>
                            )}
                            <div className="mt-4 pt-4 border-t border-gray-200">
                                {tripId && <MessageInput tripId={tripId} onMessageSent={fetchMessages} />}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TripDetailsPage;