import { json } from "@remix-run/node";
import { Link, useLoaderData } from "@remix-run/react";
import { getAdmin } from "~/session.server";
import Navigation from "~/components/Navigation";

export const loader = async ({ request }) => {
  const admin = await getAdmin(request);
  return json({ admin });
};

export const meta = () => [
  { title: "Factory Visitor Gate Pass System" },
  { name: "description", content: "Manage factory visitor gate passes efficiently" },
];

export default function Index() {
  const { admin } = useLoaderData();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation admin={admin} />

      <main className="pt-16">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <div className="text-center">
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                Factory Visitor Gate Pass System
              </h1>
              <p className="text-xl md:text-2xl mb-8 text-blue-100">
                Streamline visitor management with our comprehensive digital gate pass solution
              </p>
              <div className="max-w-3xl mx-auto text-lg text-blue-100 mb-12">
                <p>
                  Our system provides secure, efficient visitor tracking with photo capture,
                  digital forms, and instant gate pass generation. Perfect for manufacturing
                  facilities, corporate offices, and secure premises.
                </p>
              </div>

              {admin ? (
                <Link
                  to="/gate-pass"
                  className="inline-flex items-center px-8 py-4 border border-transparent text-lg font-medium rounded-md text-blue-600 bg-white hover:bg-gray-50 transition duration-150 ease-in-out shadow-lg"
                >
                  Create New Visitor Pass
                  <svg className="ml-2 -mr-1 w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center px-8 py-4 border border-transparent text-lg font-medium rounded-md text-blue-600 bg-white hover:bg-gray-50 transition duration-150 ease-in-out shadow-lg"
                >
                  Admin Login Required
                  <svg className="ml-2 -mr-1 w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zm7.707 3.293a1 1 0 010 1.414L9.414 9H17a1 1 0 110 2H9.414l1.293 1.293a1 1 0 01-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </Link>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}