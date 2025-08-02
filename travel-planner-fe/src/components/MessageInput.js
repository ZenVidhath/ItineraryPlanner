import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const MessageInput = ({ tripId, onMessageSent }) => {
    const { token } = useAuth();
    const [messageText, setMessageText] = useState('');
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (!token) {
            setError('Authentication required. Please log in.');
            return;
        }
        if (!messageText.trim()) {
            setError('Message cannot be empty.');
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/trips/${tripId}/messages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ message_text: messageText }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessageText(''); // Clear input
                onMessageSent(); // Callback to refresh messages in parent
            } else {
                setError(data.message || 'Failed to send message.');
            }
        } catch (err) {
            // REMOVED: console.error('Error sending message:', err);
            setError('Server error. Could not send message.');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="mt-4 flex space-x-2 relative"> {/* Added 'relative' here for absolute positioning of error */}
            <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Type your message..."
                className="flex-grow shadow appearance-none border rounded py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            <button
                type="submit"
                className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            >
                Send
            </button>
            {/* {error && <p className="text-red-500 text-sm mt-2 absolute -bottom-6 left-0">{error}</p>} */}
        </form>
    );
};

export default MessageInput;