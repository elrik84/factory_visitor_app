// Navigation.jsx

import { Form, Link } from "@remix-run/react";
import Logo from "../assets/icons/logo.webp";

export default function Navigation({ admin }) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-lg backdrop-filter bg-white/10 border-b border-white/20 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-gray-800">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0">
              {/* <h1 className="text-white text-xl font-bold drop-shadow-lg">
                Factory Visitor System
              </h1> */}
              <img src={Logo} alt="Factory Visitor System" className="h-[36px]" />
            </Link>
          </div>

          {admin && (
            <div className="flex items-center space-x-3">
              <Link
                to="/gate-pass"
                className="text-white/90 hover:text-white backdrop-blur-sm bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ease-in-out border border-white/10 hover:border-white/30 shadow-md hover:shadow-xl hover:scale-105"
              >
                Gate Pass
              </Link>
              <Link
                to="/visitors"
                className="text-white/90 hover:text-white backdrop-blur-sm bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ease-in-out border border-white/10 hover:border-white/30 shadow-md hover:shadow-xl hover:scale-105"
              >
                Visitor Details
              </Link>
              <Form action="/logout" method="post">
                <button
                  type="submit"
                  className="text-white/90 hover:text-white backdrop-blur-sm bg-red-500/20 hover:bg-red-500/30 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ease-in-out border border-red-300/20 hover:border-red-300/40 shadow-md hover:shadow-xl hover:scale-105"
                >
                  Logout
                </button>
              </Form>
            </div>
          )}

          {!admin && (
            <div className="flex items-center">
              <Link
                to="/login"
                className="text-white/90 hover:text-white backdrop-blur-sm bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ease-in-out border border-white/10 hover:border-white/30 shadow-md hover:shadow-xl hover:scale-105"
              >
                Admin Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
