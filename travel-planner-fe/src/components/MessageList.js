import React, { useRef, useEffect } from 'react';
import { format, parseISO } from 'date-fns';

const MessageList = ({ messages, currentUserId }) => {
    const messagesEndRef = useRef(null);

    // REMOVED: The useEffect that caused automatic scrolling.
    // If you want to re-enable auto-scrolling later, you can put this back.
    /*
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);
    */

    if (!messages || messages.length === 0) {
        return (
            <div className="flex flex-col h-full bg-gray-50 p-4 rounded-lg shadow-inner overflow-y-auto" style={{ maxHeight: '400px' }}>
                <p className="text-gray-500 text-center flex-grow flex items-center justify-center">No messages yet. Start the conversation!</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-gray-50 p-4 rounded-lg shadow-inner overflow-y-auto" style={{ maxHeight: '400px' }}>
            {messages.map((msg) => {
                let displayTime = 'Invalid Date';
                try {
                    const dateObj = parseISO(msg.timestamp);
                    if (!isNaN(dateObj.getTime())) {
                        displayTime = format(dateObj, 'MMM d, hh:mm a');
                    } else {
                        const fallbackDate = new Date(msg.timestamp);
                        if (!isNaN(fallbackDate.getTime())) {
                            displayTime = format(fallbackDate, 'MMM d, hh:mm a');
                        }
                    }
                } catch (e) {
                    // This console.error is for critical parsing issues and should not cause continuous scrolling.
                    // console.error("Error parsing timestamp:", msg.timestamp, e); // Keeping this commented, per your previous request to remove all logs.
                }

                return (
                    <div
                        key={msg.id}
                        className={`mb-3 p-2 rounded-lg max-w-[80%] ${
                            currentUserId && Number(msg.user_id) === Number(currentUserId)
                                ? 'self-end bg-blue-500 text-white'
                                : 'self-start bg-gray-200 text-gray-800'
                        }`}
                    >
                        <p className="font-semibold text-sm">
                            {currentUserId && Number(msg.user_id) === Number(currentUserId) ? 'You' : msg.sender_username || 'Unknown User'}
                        </p>
                        <p className="text-sm break-words">{msg.message_text}</p>
                        <p className="text-xs mt-1 opacity-80">{displayTime}</p>
                    </div>
                );
            })}
            {/* The scroll target is still here, but it's not being actively scrolled to by the useEffect anymore */}
            <div ref={messagesEndRef} />
        </div>
    );
};

export default MessageList;