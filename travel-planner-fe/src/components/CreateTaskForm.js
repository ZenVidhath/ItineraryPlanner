// travel-planner-fe/src/components/CreateTaskForm.js
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

// IMPORTANT: This component now takes `tripId`, not `itineraryId`
const CreateTaskForm = ({ tripId, members, onTaskCreated }) => {
    const { token } = useAuth();

    const [description, setDescription] = useState('');
    const [assignedTo, setAssignedTo] = useState(''); // Stores user ID
    const [dueDate, setDueDate] = useState('');
    const [status, setStatus] = useState('pending'); // Default status
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    // Reset form fields when tripId changes or after successful submission
    useEffect(() => {
        setDescription('');
        setAssignedTo('');
        setDueDate('');
        setStatus('pending');
        setError(null);
        setSuccess(null);
    }, [tripId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        if (!token) {
            setError('Authentication required. Please log in.');
            return;
        }

        if (!description) {
            setError('Task description is required.');
            return;
        }

        const taskData = {
            description,
            // Use 'assigned_to_user_id' as per your DB schema
            assigned_to_user_id: assignedTo ? parseInt(assignedTo) : null,
            due_date: dueDate || null, // Send null if empty
            status,
        };

        try {
            // Correct API endpoint: /api/trips/:tripId/tasks
            const response = await fetch(`http://localhost:5000/api/trips/${tripId}/tasks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(taskData),
            });

            const data = await response.json();

            if (response.ok) {
                setSuccess('Task created successfully!');
                // Reset form
                setDescription('');
                setAssignedTo('');
                setDueDate('');
                setStatus('pending');
                onTaskCreated(); // Callback to refresh tasks in parent component
            } else {
                setError(data.message || 'Failed to create task.');
            }
        } catch (err) {
            console.error('Error creating task:', err);
            setError('Server error. Could not create task.');
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <h4 className="text-lg font-semibold text-gray-700 mb-3">Add New Trip Task</h4>
            <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="taskDescription">Description:</label>
                    <textarea
                        id="taskDescription"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                        rows="2"
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    ></textarea>
                </div>
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="taskAssignedTo">Assigned To (Optional):</label>
                    <select
                        id="taskAssignedTo"
                        value={assignedTo}
                        onChange={(e) => setAssignedTo(e.target.value)}
                        className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    >
                        <option value="">Select Member</option>
                        {members.map(member => (
                            <option key={member.id} value={member.id}>
                                {member.username} ({member.email})
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="taskDueDate">Due Date (Optional):</label>
                    <input
                        type="date"
                        id="taskDueDate"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                </div>
                <div>
                    <label className="block text-gray-700 text-sm font-bold mb-1" htmlFor="taskStatus">Initial Status:</label>
                    <select
                        id="taskStatus"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>
                <button
                    type="submit"
                    className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                >
                    Add Task
                </button>
            </form>
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            {success && <p className="text-green-500 text-sm mt-2">{success}</p>}
        </div>
    );
};

export default CreateTaskForm;