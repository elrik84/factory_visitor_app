import { useLoaderData, Link } from "@remix-run/react";
import { json } from "@remix-run/node";
import { prisma } from "~/db.server";
import { useEffect, useState } from "react";

export const loader = async ({ params }) => {
  const gatePassId = params.id;

  if (!gatePassId) {
    throw new Response("Gate Pass ID is required", { status: 400 });
  }

  const gatePass = await prisma.gatePass.findUnique({
    where: { id: gatePassId },
    include: {
      visitor: true,
      personnel: true,
    },
  });

  if (!gatePass) {
    throw new Response("Gate Pass not found", { status: 404 });
  }

  return json({ gatePass });
};

export default function PrintGatePass() {
  const { gatePass } = useLoaderData();
  const [isPdfLibraryLoaded, setIsPdfLibraryLoaded] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  useEffect(() => {
    // Auto-focus for printing
    window.focus();

    // Prefer local module (installed via npm). Fallback to CDN on failure.
    const loadPdfLib = async () => {
      try {
        if (!window.html2pdf) {
          const mod = await import('html2pdf.js');
          window.html2pdf = mod.default || mod;
        }
        setIsPdfLibraryLoaded(true);
      } catch (err) {
        console.warn('Local html2pdf import failed, falling back to CDN.', err);
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
        script.async = true;
        script.onload = () => setIsPdfLibraryLoaded(true);
        script.onerror = () => {
          console.error('Failed to load PDF library');
          alert('Failed to load PDF generation library. Please check your internet connection and try again.');
        };
        document.head.appendChild(script);
      }
    };

    loadPdfLib();

    return () => {
      // No cleanup required for dynamic import; CDN script removal is optional
    };
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleSavePDF = async () => {
    if (!isPdfLibraryLoaded) {
      alert('PDF generation library is still loading. Please wait a moment and try again.');
      return;
    }

    if (isGeneratingPdf) {
      return; // Prevent multiple clicks
    }

    setIsGeneratingPdf(true);

    try {
      const element = document.getElementById('gate-pass-document');
      if (!element) {
        throw new Error('Gate pass document not found');
      }

      const opt = {
        margin: [0.5, 0.5, 0.5, 0.5],
        filename: `gate-pass-${gatePass.id.slice(-6)}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff'
        },
        jsPDF: {
          unit: 'in',
          format: 'a4',
          orientation: 'portrait'
        }
      };

      await window.html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error('PDF generation error:', error);
      alert('Failed to generate PDF. Please try again or use the print option.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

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

  return (
    <>
      {/* Print Styles */}
      <style>{`
        @media print {
          body { margin: 0; }
          .no-print { display: none !important; }
          .print-container { 
            width: 100%; 
            max-width: none; 
            margin: 0; 
            padding: 20px;
            box-shadow: none;
          }
          .gate-pass-card {
            border: 2px solid #000;
            page-break-inside: avoid;
          }
        }
        
        @page {
          size: A4;
          margin: 0.5in;
        }
      `}</style>

      <div className="min-h-screen bg-gray-100 py-8">
        <div className="print-container max-w-4xl mx-auto px-4">
          {/* Action Buttons */}
          <div className="no-print mb-6 flex flex-wrap gap-4 justify-center">
            <button
              onClick={() => navigate('/')}
              className="text-white/90 leading-[1] inline-flex items-center justify-center gap-[2px ] bg-black/90 hover:text-white backdrop-blur-sm hover:bg-black/50 pl-[12px] pr-[20px] py-[14px] rounded-xl text-[16px] font-medium transition-all duration-300 ease-in-out border border-white/10 hover:border-white/30 shadow-md hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <svg className="mr-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150"
            >
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Print Document
            </button>

            <button
              onClick={handleSavePDF}
              disabled={!isPdfLibraryLoaded || isGeneratingPdf}
              className={`inline-flex items-center px-6 py-3 border border-gray-300 rounded-md shadow-sm text-sm font-medium transition duration-150 ${!isPdfLibraryLoaded || isGeneratingPdf
                ? 'text-gray-400 bg-gray-100 cursor-not-allowed'
                : 'text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                }`}
            >
              {isGeneratingPdf ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating PDF...
                </>
              ) : !isPdfLibraryLoaded ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Loading PDF Library...
                </>
              ) : (
                <>
                  <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Save as PDF
                </>
              )}
            </button>

            <div className="flex gap-2">
              <Link
                to="/gate-pass"
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150"
              >
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Create New Pass
              </Link>

              <Link
                to="/visitors"
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150"
              >
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                View All Visitors
              </Link>
            </div>
          </div>

          {/* Professional Visitor Gate Pass Document */}
          <div id="gate-pass-document" className="gate-pass-card bg-white shadow-lg mx-auto border-2 border-gray-300" style={{
            width: '8.5in',
            minHeight: '11in',
            padding: '0.5in'
          }}>
            {/* Header Section */}
            <div className="pb-6 mb-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h1 className="text-4xl font-bold text-gray-800 mb-2">VISITOR GATE PASS</h1>
                  <p className="text-lg text-gray-700 font-medium">Factory Security Access Document</p>
                  <p className="text-sm text-gray-600 mt-1">Sial Manufacturers - Sandila, Uttar Pradesh</p>
                </div>
                <div className="text-right mt-2">
                  {/* <div className="bg-blue-600 text-white px-6 py-3 rounded-lg mb-2">
                    <p className="text-sm font-medium">Gate Pass No.</p>
                    <p className="text-xl font-bold">#{gatePass.id.slice(-8).toUpperCase()}</p>
                  </div> */}
                  <p className="text-sm text-gray-600">Date: {formatDate(gatePass.date)}</p>
                  <p className="text-sm text-gray-600">Time: {formatTime(gatePass.timeIn)}</p>
                </div>
              </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-3 gap-8 mb-8">
              {/* Visitor Information Section */}
              <div className="col-span-2">
                <div className="p-6 rounded-lg border border-gray-300 mb-6">
                  <h2 className="text-xl font-bold text-gray-800 mb-4 border-b-1 border-gray-300">
                    VISITOR INFORMATION
                  </h2>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">Full Name</label>
                      <p className="text-lg font-bold text-gray-900 border-b border-gray-300 pb-1">
                        {gatePass.visitor.fullName}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">Mobile Number</label>
                      <p className="text-lg font-bold text-gray-900 border-b border-gray-300 pb-1">
                        {gatePass.visitor.mobileNumber}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">ID Type</label>
                      <p className="text-lg font-bold text-gray-900 border-b border-gray-300 pb-1">
                        {gatePass.visitor.identificationType}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">ID Number</label>
                      <p className="text-lg font-bold text-gray-900 border-b border-gray-300 pb-1">
                        {gatePass.visitor.identificationNumber}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Address</label>
                    <p className="text-lg text-gray-900 pb-1">
                      {gatePass.visitor.address}
                    </p>
                  </div>
                </div>

                {/* Visit Details Section */}
                <div className=" p-6 rounded-lg border border-gray-300">
                  <h2 className="text-xl font-bold text-gray-800 mb-4 border-b-1 border-gray-300">
                    VISIT DETAILS
                  </h2>

                  {/* <div className="grid grid-cols-2 gap-4 mb-4"> */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Person to Meet</label>
                    <p className="text-lg font-bold text-gray-900 border-b border-gray-300 pb-1">
                      {gatePass.personnel ? gatePass.personnel.name : 'N/A'}
                    </p>
                    {/* {gatePass.personnel && (
                        <p className="text-sm text-gray-600 mt-1">
                          {gatePass.personnel.designation}, {gatePass.personnel.department}
                        </p>
                      )} */}
                  </div>
                  {/* <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">Status</label>
                      <span className={`inline-flex px-4 py-2 rounded-full text-sm font-bold ${gatePass.status === 'ACTIVE'
                        ? 'bg-green-100 text-green-800 border border-green-300'
                        : 'bg-gray-100 text-gray-800 border border-gray-300'
                        }`}>
                        {gatePass.status}
                      </span>
                    </div> */}
                  {/* </div> */}

                  <div className="mt-4">
                    <label className="block text-sm font-semibold text-gray-600 mb-1">Purpose of Visit</label>
                    <p className="text-lg text-gray-900 border-b border-gray-300 pb-1">
                      {gatePass.purposeOfVisit}
                    </p>
                  </div>
                </div>
              </div>

              {/* Photo Section */}
              <div className="col-span-1">
                <div className="text-center">
                  {/* <h3 className="text-lg font-bold text-gray-800 mb-4">VISITOR PHOTO</h3> */}
                  <div className="border-2 border-gray-400 bg-white p-2 mb-4" style={{
                    width: '100%',
                    height: 'auto',
                    aspectRatio: '1 / 1.2',
                  }}>
                    {gatePass.visitor.photo ? (
                      <img
                        src={gatePass.visitor.photo}
                        alt="Visitor"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <div className="text-center text-gray-500">
                          <svg className="mx-auto h-16 w-16 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          <p className="text-sm font-medium">PHOTO</p>
                          <p className="text-xs">NOT AVAILABLE</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* QR Code Placeholder */}
                  {/* <div className="border-2 border-dashed border-gray-400 bg-white p-4 rounded">
                    <div className="w-24 h-24 mx-auto bg-gray-100 border border-gray-300 flex items-center justify-center">
                      <div className="text-center text-gray-500">
                        <svg className="mx-auto h-8 w-8 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                        </svg>
                        <p className="text-xs font-medium">QR CODE</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 mt-2">#{gatePass.id.slice(-6)}</p>
                  </div> */}
                </div>
              </div>
            </div>

            {/* Security Section */}
            <div className=" border-2 border-gray-300 rounded-lg p-6 mb-6">
              {/* <h2 className="text-xl font-bold text-gray-800 mb-4 text-center">
                SECURITY CHECKPOINT
              </h2> */}

              <div className="grid grid-cols-3 gap-8">
                <div className="text-center">
                  <label className="block text-sm font-semibold text-gray-600 mb-2">TIME OUT</label>
                  <div className="border-b-2 border-gray-400 pb-2 min-h-[2rem] flex items-end justify-center">
                    {gatePass.timeOut ? (
                      <p className="text-xl font-bold text-gray-900">{formatTime(gatePass.timeOut)}</p>
                    ) : (
                      <p className="text-gray-500 italic"></p>
                    )}
                  </div>
                </div>

                <div className="text-center">
                  <label className="block text-sm font-semibold text-gray-600 mb-2">SECURITY OFFICER SIGNATURE</label>
                  <div className="border-b-2 border-gray-400 pb-2 min-h-[2rem] flex items-end justify-center">
                    <p className="text-gray-500 italic"></p>
                  </div>
                </div>

                <div className="text-center">
                  <label className="block text-sm font-semibold text-gray-600 mb-2">EXIT DATE</label>
                  <div className="border-b-2 border-gray-400 pb-2 min-h-[2rem] flex items-end justify-center">
                    <p className="text-gray-500 italic"></p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            {/* <div className="border-t-2 border-gray-300 pt-4">
              <div className="bg-red-50 border border-red-300 rounded-lg p-4 mb-4">
                <h3 className="text-lg font-bold text-red-800 mb-2">IMPORTANT INSTRUCTIONS:</h3>
                <ul className="text-sm text-red-700 space-y-1">
                  <li>• This gate pass must be returned to security upon exit</li>
                  <li>• Visitors must be accompanied by authorized personnel at all times</li>
                  <li>• Valid for single entry only on the date mentioned above</li>
                  <li>• Lost passes must be reported immediately to security</li>
                </ul>
              </div>

              <div className="flex justify-between items-center text-xs text-gray-500">
                <div>
                  <p><strong>Generated on:</strong> {new Date().toLocaleString('en-IN')}</p>
                  <p><strong>System:</strong> Factory Visitor Management System v2.0</p>
                </div>
                <div className="text-right">
                  <p><strong>Contact:</strong> info@sialmanufacturers.in</p>
                  <p><strong>Emergency:</strong> +91-XXXX-XXXXXX</p>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </>
  );
}