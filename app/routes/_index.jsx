// index.jsx (ShadCN UI Style - Light Theme)

import { json } from "@remix-run/node";
import { Link, useLoaderData } from "@remix-run/react";
import { getAdmin } from "~/session.server";
import Navigation from "~/components/Navigation";
import Hero from "../assets/images/hero.webp"
import BannerLogo from "../assets/icons/logo.jpg"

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
    <div className="min-h-screen bg-background">
      <Navigation admin={admin} />

      <main className="pt-16">
        {/* Hero Section */}
        <div className="border-b bg-gradient-to-b from-background to-muted/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-4 items-center text-center py-24">
            <div className="text-left flex-1 space-y-6">
              <div className="space-y-2">
                <img src={BannerLogo} className="w-auto h-16 mb-2" alt="" />
                <p className="text-xl mb-5 md:text-2xl text-muted-foreground max-w-3xl mx-auto">
                  Sial Manufacturers
                </p>
                <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground">
                  Visitor Pass Management system.
                </h1>
              </div>

              <div className="max-w-3xl mx-auto">
                <p className="text-base text-muted-foreground leading-relaxed">
                  Welcome, please tap on button to check-in
                </p>
              </div>

              <div className="pt-6">
                {admin ? (
                  <Link
                    to="/gate-pass"
                    className="text-white/90 leading-[1] flex items-center w-fit gap-3 bg-black/90 hover:text-white backdrop-blur-sm hover:bg-black/50 px-[26px] py-[14px] rounded-xl text-[16px] font-medium transition-all duration-300 ease-in-out border border-white/10 hover:border-white/30 shadow-md hover:shadow-xl hover:scale-105"
                  >
                    Create Visitor Pass
                    <svg
                      className="w-[24px] h-[24px] leading-[1]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-input bg-background px-8 py-3 text-sm font-medium text-foreground shadow-sm hover:bg-accent hover:text-accent-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    Admin Login Required
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                      />
                    </svg>
                  </Link>
                )}
              </div>
            </div>
            {/* Hero Image */}
            <div className="w-1/2">
              <img
                src={Hero || "https://webleyscott.in/cdn/shop/files/WP45231911.45Auto-5.webp?v=1740637776&width=823"}
                alt="Factory Visitor Gate Pass System"
                className="w-full aspect-[3/2.4] h-auto object-cover rounded-lg"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
