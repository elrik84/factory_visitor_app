import { json } from "@remix-run/node";
import { useLoaderData, Link, useSearchParams, Form } from "@remix-run/react";
import { requireAdmin } from "~/session.server";
import { getAllGatePasses, deleteGatePass } from "~/models/gatepass.server";
import Navigation from "~/components/Navigation";

export const action = async ({ request }) => {
  const formData = await request.formData();
  const gatePassId = formData.get("gatePassId");

  if (typeof gatePassId !== "string") {
    return json({ errors: { gatePassId: "Gate Pass ID is required" } }, { status: 400 });
  }

  await deleteGatePass(gatePassId);

  return json({ success: true });
};

export const loader = async ({ request }) => {
  const admin = await requireAdmin(request);
  const url = new URL(request.url);
  const page = parseInt(url.searchParams.get("page") || "1", 10);
  const search = url.searchParams.get("search") || "";
  const sortBy = url.searchParams.get("sortBy") || "createdAt";
  const sortOrder = url.searchParams.get("sortOrder") || "desc";
  const paginationData = await getAllGatePasses(page, 20, search, sortBy, sortOrder);
  return json({ admin, search, sortBy, sortOrder, ...paginationData });
};

export default function Visitors() {
  const { admin, gatePasses, totalCount, totalPages, currentPage, hasNextPage, hasPreviousPage, search, sortBy, sortOrder } = useLoaderData();
  const [searchParams, setSearchParams] = useSearchParams();

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getStatusBadge = (status) => {
    const baseClasses = "inline-flex px-2 py-1 rounded-full text-xs font-medium";
    switch (status) {
      case 'ACTIVE':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'COMPLETED':
        return `${baseClasses} bg-gray-100 text-gray-800`;
      default:
        return `${baseClasses} bg-blue-100 text-blue-800`;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation admin={admin} />

      <main className="pt-16">
        {/* Hero Section */}
        <div className=" bg-gradient-to-b from-background to-muted/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
            <div className="text-center space-y-6">
              <div className="space-y-2">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                  Visitor Pass Management Dashboard
                </h1>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <div className="bg-card rounded-xl border border-border shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Total Visitors</p>
                  <p className="text-3xl font-bold text-foreground">{totalCount}</p>
                </div>
              </div>
            </div>
            <div className="bg-card rounded-xl border border-border shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Today's Visits</p>
                  <p className="text-3xl font-bold text-foreground">
                    {gatePasses.filter(gp => {
                      const today = new Date().toDateString();
                      const visitDate = new Date(gp.date).toDateString();
                      return today === visitDate;
                    }).length}
                  </p>
                </div>
              </div>
            </div>
          </div>
          {/* Search and Filter Section */}
          <div className="mb-8">
            <div className="bg-card rounded-xl border border-border shadow-sm p-6">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex-1 max-w-md">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      placeholder="Search visitors by name, phone, ID, or purpose..."
                      defaultValue={search}
                      onChange={(e) => {
                        const newSearchParams = new URLSearchParams(searchParams);
                        if (e.target.value) {
                          newSearchParams.set("search", e.target.value);
                        } else {
                          newSearchParams.delete("search");
                        }
                        newSearchParams.delete("page"); // Reset to first page on search
                        setSearchParams(newSearchParams);
                      }}
                      className="block w-full pl-10 pr-3 py-3 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-sm text-muted-foreground">
                    Sort by:
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      const newSearchParams = new URLSearchParams(searchParams);
                      newSearchParams.set("sortBy", e.target.value);
                      newSearchParams.delete("page"); // Reset to first page on sort change
                      setSearchParams(newSearchParams);
                    }}
                    className="px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                  >
                    <option value="createdAt">Date Created</option>
                    <option value="visitorName">Visitor Name</option>
                    <option value="personnelName">Meeting With</option>
                    <option value="date">Visit Date</option>
                    <option value="timeIn">Time In</option>
                    <option value="status">Status</option>
                  </select>

                  <button
                    onClick={() => {
                      const newSearchParams = new URLSearchParams(searchParams);
                      const newOrder = sortOrder === "asc" ? "desc" : "asc";
                      newSearchParams.set("sortOrder", newOrder);
                      newSearchParams.delete("page"); // Reset to first page on sort change
                      setSearchParams(newSearchParams);
                    }}
                    className="p-2 border border-border rounded-lg bg-background text-foreground hover:bg-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    title={`Sort ${sortOrder === "asc" ? "Descending" : "Ascending"}`}
                  >
                    <svg className={`w-4 h-4 transition-transform ${sortOrder === "desc" ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                    </svg>
                  </button>

                  {(search || sortBy !== "createdAt" || sortOrder !== "desc") && (
                    <button
                      onClick={() => {
                        const newSearchParams = new URLSearchParams();
                        setSearchParams(newSearchParams);
                      }}
                      className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground bg-muted/20 hover:bg-muted/40 rounded-lg transition-colors"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Visitors Table */}
          <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-muted/30">
              <h2 className="text-xl font-semibold text-foreground">All Visitors</h2>
              <p className="text-sm text-muted-foreground mt-1">Complete list of visitor gate passes</p>
            </div>

            {gatePasses.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 mx-auto mb-4 bg-muted/50 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">No visitors yet</h3>
                <p className="text-muted-foreground mb-6 max-w-sm mx-auto">Get started by creating your first visitor gate pass to begin tracking visits.</p>
                <Link
                  to="/gate-pass"
                  className="text-white/90 leading-[1] inline-flex items-center gap-3 bg-black/90 hover:text-white backdrop-blur-sm hover:bg-black/50 px-[20px] py-[12px] rounded-xl text-[14px] font-medium transition-all duration-300 ease-in-out border border-white/10 hover:border-white/30 shadow-md hover:shadow-xl hover:scale-105"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Create Gate Pass
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-border">
                  <thead className="bg-muted/20">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Pass Id
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button
                          onClick={() => {
                            const newSearchParams = new URLSearchParams(searchParams);
                            const newSortBy = "visitorName";
                            const newOrder = sortBy === "visitorName" && sortOrder === "asc" ? "desc" : "asc";
                            newSearchParams.set("sortBy", newSortBy);
                            newSearchParams.set("sortOrder", newOrder);
                            newSearchParams.delete("page");
                            setSearchParams(newSearchParams);
                          }}
                          className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors group"
                        >
                          Visitor Details
                          <svg className={`w-3 h-3 transition-transform ${sortBy === "visitorName" ? (sortOrder === "asc" ? "rotate-0" : "rotate-180") : "opacity-0 group-hover:opacity-50"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                          </svg>
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Contact
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button
                          onClick={() => {
                            const newSearchParams = new URLSearchParams(searchParams);
                            const newSortBy = "date";
                            const newOrder = sortBy === "date" && sortOrder === "asc" ? "desc" : "asc";
                            newSearchParams.set("sortBy", newSortBy);
                            newSearchParams.set("sortOrder", newOrder);
                            newSearchParams.delete("page");
                            setSearchParams(newSearchParams);
                          }}
                          className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors group"
                        >
                          Visit Info
                          <svg className={`w-3 h-3 transition-transform ${sortBy === "date" ? (sortOrder === "asc" ? "rotate-0" : "rotate-180") : "opacity-0 group-hover:opacity-50"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                          </svg>
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button
                          onClick={() => {
                            const newSearchParams = new URLSearchParams(searchParams);
                            const newSortBy = "status";
                            const newOrder = sortBy === "status" && sortOrder === "asc" ? "desc" : "asc";
                            newSearchParams.set("sortBy", newSortBy);
                            newSearchParams.set("sortOrder", newOrder);
                            newSearchParams.delete("page");
                            setSearchParams(newSearchParams);
                          }}
                          className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors group"
                        >
                          Status & Actions
                          <svg className={`w-3 h-3 transition-transform ${sortBy === "status" ? (sortOrder === "asc" ? "rotate-0" : "rotate-180") : "opacity-0 group-hover:opacity-50"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                          </svg>
                        </button>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-card divide-y divide-border">
                    {gatePasses.map((gatePass) => (
                      <tr key={gatePass.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-foreground">
                            #{String(gatePass.id).padStart(4, '0')}
                          </div>
                          {/* <div className="text-sm text-muted-foreground">
                            {formatDate(gatePass.date)}
                          </div> */}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-12 w-12">
                              {gatePass.visitor.photo ? (
                                <img
                                  className="h-12 w-12 rounded-xl object-cover border-2 border-border"
                                  src={gatePass.visitor.photo}
                                  alt=""
                                />
                              ) : (
                                <div className="h-12 w-12 rounded-xl bg-muted border-2 border-border flex items-center justify-center">
                                  <svg className="h-6 w-6 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                </div>
                              )}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-semibold text-foreground">
                                {gatePass.visitor.fullName}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {gatePass.visitor.identificationType}: {gatePass.visitor.identificationNumber || "N/A"}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-foreground">{gatePass.visitor.mobileNumber}</div>
                          <div className="text-sm text-muted-foreground max-w-xs truncate">
                            {gatePass.visitor.address}
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="text-sm text-foreground">
                            <span className="font-medium">Meeting:</span> {gatePass.personnel.name}
                          </div>
                          <div className="text-sm text-muted-foreground mt-1">
                            <span className="font-medium">Purpose:</span> {gatePass.purposeOfVisit}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            <span className="font-medium">Time In:</span> {formatTime(gatePass.timeIn)} - {formatDate(gatePass.date)}
                            {gatePass.timeOut && (
                              <span> | <span className="font-medium">Time Out:</span> {formatTime(gatePass.timeOut)}</span>
                            )}
                          </div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center gap-2 justify-between">
                            <Link
                              to={`/gate-pass-print/${gatePass.id}`}
                              className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-primary hover:text-primary/80 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              View/Print
                            </Link>
                            <Form
                              method="post"
                              onSubmit={(event) => {
                                const response = confirm(
                                  "Are you sure you want to delete this entry?"
                                );
                                if (!response) {
                                  event.preventDefault();
                                }
                              }}
                            >
                              <input type="hidden" name="gatePassId" value={gatePass.id} />
                              <button
                                type="submit"
                                className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-[#e7000b] hover:bg-[#e7000b]/20 rounded-lg transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>

                              </button>
                            </Form>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            {gatePasses.length > 0 && totalPages > 1 && (
              <div className="px-6 py-4 border-t border-border bg-muted/10">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    Showing {((currentPage - 1) * 20) + 1} to {Math.min(currentPage * 20, totalCount)} of {totalCount} visitors
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        const newSearchParams = new URLSearchParams(searchParams);
                        newSearchParams.set("page", (currentPage - 1).toString());
                        setSearchParams(newSearchParams);
                      }}
                      disabled={!hasPreviousPage}
                      className="inline-flex items-center px-3 py-2 text-sm font-medium text-muted-foreground bg-card border border-border rounded-lg hover:bg-muted/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      Previous
                    </button>

                    <div className="flex items-center space-x-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }

                        return (
                          <button
                            key={pageNum}
                            onClick={() => {
                              const newSearchParams = new URLSearchParams(searchParams);
                              newSearchParams.set("page", pageNum.toString());
                              setSearchParams(newSearchParams);
                            }}
                            className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${pageNum === currentPage
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground bg-card border border-border hover:bg-muted/50"
                              }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => {
                        const newSearchParams = new URLSearchParams(searchParams);
                        newSearchParams.set("page", (currentPage + 1).toString());
                        setSearchParams(newSearchParams);
                      }}
                      disabled={!hasNextPage}
                      className="inline-flex items-center px-3 py-2 text-sm font-medium text-muted-foreground bg-card border border-border rounded-lg hover:bg-muted/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Next
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}