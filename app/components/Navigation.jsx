import { Form, Link } from "@remix-run/react";

export default function Navigation({ admin }) {
  return (
    <nav className="bg-blue-600 shadow-lg fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0">
              <h1 className="text-white text-xl font-bold">Factory Visitor System</h1>
            </Link>
          </div>
          
          {admin && (
            <div className="flex items-center space-x-4">
              <Link
                to="/gate-pass"
                className="text-white hover:bg-blue-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition duration-150 ease-in-out"
              >
                Gate Pass
              </Link>
              <Link
                to="/visitor-details"
                className="text-white hover:bg-blue-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition duration-150 ease-in-out"
              >
                Visitor Details
              </Link>
              <Form action="/logout" method="post">
                <button
                  type="submit"
                  className="text-white hover:bg-blue-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition duration-150 ease-in-out"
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
                className="text-white hover:bg-blue-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition duration-150 ease-in-out"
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