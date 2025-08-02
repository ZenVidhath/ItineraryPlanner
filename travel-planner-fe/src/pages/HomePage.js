import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
    const { isAuthenticated } = useAuth();

    return (
        <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
            {/* Hero Section */}
            <header className="relative flex flex-col items-center justify-center min-h-[70vh] text-white p-8 overflow-hidden">
                {/* Background Overlay with Gradient and Pattern */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-700 via-purple-700 to-indigo-800 opacity-90 z-0"></div>
                <div className="absolute inset-0 z-0 opacity-10" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.4' fill-rule='evenodd'%3E%3Cpath d='M0 40L40 0H20L0 20M40 40V20L20 40'/%3E%3C/g%3E%3C/svg%3E")`
                }}></div>

                <div className="relative z-10 text-center max-w-4xl mx-auto px-4 py-12 rounded-xl bg-white bg-opacity-10 backdrop-filter backdrop-blur-sm shadow-2xl transition-all duration-500 transform hover:scale-[1.01]">
                    <h1 className="text-4xl md:text-6xl font-extrabold mb-4 drop-shadow-lg leading-tight">
                        Journey Together, Simplified.
                    </h1>
                    <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-prose mx-auto font-light leading-relaxed">
                        Say goodbye to chaotic group planning. Travel Planner streamlines your adventures,
                        from shared itineraries and collaborative tasks to real-time chat, making every trip unforgettable.
                    </p>

                    {/* Conditional Call to Action */}
                    {isAuthenticated ? (
                        <Link
                            to="/dashboard"
                            className="inline-block bg-white text-blue-700 font-bold py-3 px-10 rounded-full text-xl shadow-lg hover:bg-gray-100 transform transition-all duration-300 hover:scale-105 active:scale-95 border-2 border-white"
                        >
                            Explore Your Trips
                        </Link>
                    ) : (
                        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                            <Link
                                to="/register"
                                className="inline-block bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-10 rounded-full text-xl shadow-lg transform transition-all duration-300 hover:scale-105 active:scale-95"
                            >
                                Get Started Free
                            </Link>
                            <Link
                                to="/login"
                                className="inline-block bg-transparent border-2 border-white text-white font-bold py-3 px-10 rounded-full text-xl shadow-lg hover:bg-white hover:text-blue-700 transform transition-all duration-300 hover:scale-105 active:scale-95"
                            >
                                Login
                            </Link>
                        </div>
                    )}
                </div>
            </header>

            {/* Feature Section */}
            <section className="py-16 bg-gray-50 px-4">
                <div className="max-w-6xl mx-auto text-center mb-12">
                    <h2 className="text-4xl md:text-5xl font-extrabold text-gray-800 mb-4">
                        Everything You Need, All in One Place
                    </h2>
                    <p className="text-lg md:text-xl text-gray-600">
                        From the moment you dream it, to the moment you return, Travel Planner has features designed to make every step seamless.
                    </p>
                </div>

                <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Feature Card 1: Itinerary */}
                    <div className="bg-white rounded-lg shadow-xl p-8 transform transition-all duration-300 hover:scale-105 hover:shadow-2xl flex flex-col items-center text-center">
                        <div className="text-5xl text-blue-600 mb-4">✈️</div> {/* Icon Placeholder */}
                        <h3 className="text-2xl font-semibold text-gray-900 mb-3">Shared Itineraries</h3>
                        <p className="text-gray-600">
                            Create detailed day-by-day plans, add activities, locations, and timings. Everyone stays on the same page, effortlessly.
                        </p>
                    </div>

                    {/* Feature Card 2: Tasks */}
                    <div className="bg-white rounded-lg shadow-xl p-8 transform transition-all duration-300 hover:scale-105 hover:shadow-2xl flex flex-col items-center text-center">
                        <div className="text-5xl text-purple-600 mb-4">✅</div> {/* Icon Placeholder */}
                        <h3 className="text-2xl font-semibold text-gray-900 mb-3">Collaborative Tasks</h3>
                        <p className="text-gray-600">
                            Assign responsibilities, set due dates, and track progress. From booking flights to packing lists, get things done together.
                        </p>
                    </div>

                    {/* Feature Card 3: Chat */}
                    <div className="bg-white rounded-lg shadow-xl p-8 transform transition-all duration-300 hover:scale-105 hover:shadow-2xl flex flex-col items-center text-center">
                        <div className="text-5xl text-indigo-600 mb-4">💬</div> {/* Icon Placeholder */}
                        <h3 className="text-2xl font-semibold text-gray-900 mb-3">Real-time Group Chat</h3>
                        <p className="text-gray-600">
                            Communicate instantly with your travel companions. Share ideas, updates, and last-minute changes, all in one place.
                        </p>
                    </div>
                </div>
            </section>

            {/* Optional: Footer */}
            <footer className="py-8 bg-gray-800 text-center text-gray-300 text-sm">
                <div className="max-w-6xl mx-auto px-4">
                    <p>&copy; {new Date().getFullYear()} Travel Planner. All rights reserved.</p>
                    {/* You can add more links here like Privacy Policy, Terms of Service */}
                </div>
            </footer>
        </div>
    );
};

export default HomePage;