import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { isAuthenticated, user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login'); // Redirect to login page after logout
    };

    return (
        <nav className="bg-gradient-to-r from-blue-700 to-indigo-700 p-4 text-white shadow-lg">
            <div className="container mx-auto flex justify-between items-center px-4">
                {/* Brand/Logo */}
                <Link to="/" className="text-2xl md:text-3xl font-extrabold tracking-wide transform transition-transform duration-300 hover:scale-105">
                    Travel Planner
                </Link>

                {/* Navigation Links */}
                <ul className="flex items-center space-x-4 md:space-x-6">
                    {!isAuthenticated ? (
                        <>
                            <li>
                                <Link
                                    to="/login"
                                    className="text-lg font-medium hover:text-blue-200 transition-colors duration-200 ease-in-out px-3 py-2 rounded-md hover:bg-white hover:bg-opacity-10"
                                >
                                    Login
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/register"
                                    className="text-lg font-medium bg-white text-blue-700 py-2 px-4 rounded-md shadow-md hover:bg-gray-100 transition-all duration-200 ease-in-out transform hover:scale-105"
                                >
                                    Register
                                </Link>
                            </li>
                        </>
                    ) : (
                        <>
                            {/* User Greeting */}
                            <li>
                                <span className="text-lg font-medium text-blue-100 px-3 py-2 rounded-md">
                                    Hello, {user?.username || 'Traveler'}!
                                </span>
                            </li>
                            {/* Dashboard Link */}
                            <li>
                                <Link
                                    to="/dashboard"
                                    className="text-lg font-medium hover:text-blue-200 transition-colors duration-200 ease-in-out px-3 py-2 rounded-md hover:bg-white hover:bg-opacity-10"
                                >
                                    Dashboard
                                </Link>
                            </li>
                            {/* Logout Button */}
                            <li>
                                <button
                                    onClick={handleLogout}
                                    className="text-lg font-medium bg-red-500 text-white py-2 px-4 rounded-md shadow-md hover:bg-red-600 transition-all duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-opacity-75"
                                >
                                    Logout
                                </button>
                            </li>
                        </>
                    )}
                </ul>
            </div>
        </nav>
    );
};

export default Navbar;