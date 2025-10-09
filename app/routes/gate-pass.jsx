import { json, redirect } from "@remix-run/node";
import { Form, useActionData, useLoaderData, useNavigation } from "@remix-run/react";
import { requireAdmin } from "~/session.server";
import { createVisitor } from "~/models/visitor.server";
import { createGatePass } from "~/models/gatepass.server";
import { getPersonnelByName, createPersonnel } from "~/models/personnel.server";
import Navigation from "~/components/Navigation";
import PhotoCapture from "~/components/PhotoCapture";
import Toast from "~/components/Toast";
import { useState, useEffect } from "react";

export const loader = async ({ request }) => {
  const admin = await requireAdmin(request);
  return json({ admin });
};

export const action = async ({ request }) => {
  console.log("🚀 Gate Pass Action Started");
  await requireAdmin(request);

  const formData = await request.formData();
  console.log("📝 Form Data Received:", Object.fromEntries(formData.entries()));

  const date = formData.get("date");
  const fullName = formData.get("fullName");
  const mobileNumber = formData.get("mobileNumber");
  const identificationType = formData.get("identificationType");
  const identificationNumber = formData.get("identificationNumber");
  const address = formData.get("address");
  const whomToMeet = formData.get("whomToMeet");
  const purposeOfVisit = formData.get("purposeOfVisit");
  const timeIn = formData.get("timeIn");
  const photoData = formData.get("photoData");

  console.log("🔍 Parsed Form Values:", {
    date, fullName, mobileNumber, identificationType,
    identificationNumber, address, whomToMeet, purposeOfVisit, timeIn,
    hasPhoto: !!photoData
  });

  const errors = {};

  if (!date) errors.date = "Date is required";
  if (!fullName) errors.fullName = "Full name is required";
  if (!mobileNumber) errors.mobileNumber = "Mobile number is required";
  if (!identificationType) errors.identificationType = "ID type is required";
  if (!identificationNumber) errors.identificationNumber = "ID number is required";
  if (!address) errors.address = "Address is required";
  if (!whomToMeet) errors.whomToMeet = "Person to meet is required";
  if (!purposeOfVisit) errors.purposeOfVisit = "Purpose of visit is required";
  if (!timeIn) errors.timeIn = "Time in is required";

  // Validate mobile number format
  if (mobileNumber && !/^\d{10}$/.test(mobileNumber)) {
    errors.mobileNumber = "Mobile number must be 10 digits";
  }

  if (Object.keys(errors).length > 0) {
    console.log("❌ Validation Errors:", errors);
    return json({ errors }, { status: 400 });
  }

  console.log("✅ Validation Passed - Creating visitor and gate pass");

  try {
    // Find or create personnel
    let personnel = await getPersonnelByName(whomToMeet);
    if (!personnel) {
      personnel = await createPersonnel({
        name: whomToMeet,
        department: "N/A", // Default department
        designation: "N/A", // Default designation
      });
    }

    // Create visitor
    console.log("👤 Creating visitor...");
    const visitor = await createVisitor({
      fullName,
      mobileNumber,
      identificationType,
      identificationNumber,
      address,
      photo: photoData || null,
    });
    console.log("✅ Visitor created:", visitor.id);

    // Create gate pass
    console.log("🎫 Creating gate pass...");
    const gatePass = await createGatePass({
      date: new Date(date),
      purposeOfVisit,
      timeIn: new Date(`${date}T${timeIn}`),
      visitorId: visitor.id,
      personnelId: personnel.id,
    });
    console.log("✅ Gate pass created:", gatePass.id);

    console.log("🎯 Redirecting to print page:", `/gate-pass-print/${gatePass.id}`);

    // Immediate redirect without delay
    return redirect(`/gate-pass-print/${gatePass.id}`);
  } catch (error) {
    console.error("💥 Error creating gate pass:", error);
    return json({ errors: { general: "Failed to create gate pass" } }, { status: 500 });
  }
};

export default function GatePass() {
  const { admin } = useLoaderData();
  const actionData = useActionData();
  const navigation = useNavigation();
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const isSubmitting = navigation.state === "submitting";



  const handlePhotoCapture = (photoData) => {
    setCapturedPhoto(photoData);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation admin={admin} />

      {/* Success Toast */}
      {showSuccessToast && (
        <Toast
          message="Gate Pass created successfully! Redirecting to print view..."
          type="success"
          onClose={() => setShowSuccessToast(false)}
          duration={2000}
        />
      )}

      <main className="pt-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white shadow-lg rounded-lg overflow-hidden">
            <div className="bg-blue-600 px-6 py-4">
              <h1 className="text-2xl font-bold text-white">Create New Gate Pass</h1>
              <p className="text-blue-100">Fill in all visitor details to generate a gate pass</p>
            </div>

            <Form method="post" className="p-6 space-y-6">
              {actionData?.errors?.general && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="flex">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <div className="ml-3">
                      <p className="text-sm text-red-800">{actionData.errors.general}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className=" grid-cols-1 hidden md:grid-cols-2 gap-6">
                {/* Date */}
                <div>
                  <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                    Date *
                  </label>
                  <input
                    type="date"
                    id="date"
                    name="date"
                    required
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  {actionData?.errors?.date && (
                    <p className="mt-1 text-sm text-red-600">{actionData.errors.date}</p>
                  )}
                </div>

                {/* Time In */}
                <div className="">
                  <label htmlFor="timeIn" className="block text-sm font-medium text-gray-700 mb-2">
                    Time In *
                  </label>
                  <input
                    type="time"
                    id="timeIn"
                    name="timeIn"
                    required
                    defaultValue={new Date().toTimeString().slice(0, 5)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  {actionData?.errors?.timeIn && (
                    <p className="mt-1 text-sm text-red-600">{actionData.errors.timeIn}</p>
                  )}
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter visitor's full name"
                />
                {actionData?.errors?.fullName && (
                  <p className="mt-1 text-sm text-red-600">{actionData.errors.fullName}</p>
                )}
              </div>

              {/* Mobile Number */}
              <div>
                <label htmlFor="mobileNumber" className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  id="mobileNumber"
                  name="mobileNumber"
                  required
                  pattern="[0-9]{10}"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="10-digit mobile number"
                />
                {actionData?.errors?.mobileNumber && (
                  <p className="mt-1 text-sm text-red-600">{actionData.errors.mobileNumber}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* ID Type */}
                <div>
                  <label htmlFor="identificationType" className="block text-sm font-medium text-gray-700 mb-2">
                    ID Type *
                  </label>
                  <select
                    id="identificationType"
                    name="identificationType"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select ID Type</option>
                    <option value="Aadhar Card">Aadhar Card</option>
                    <option value="PAN Card">PAN Card</option>
                    <option value="Driving License">Driving License</option>
                    <option value="Passport">Passport</option>
                    <option value="Voter ID">Voter ID</option>
                  </select>
                  {actionData?.errors?.identificationType && (
                    <p className="mt-1 text-sm text-red-600">{actionData.errors.identificationType}</p>
                  )}
                </div>

                {/* ID Number */}
                <div>
                  <label htmlFor="identificationNumber" className="block text-sm font-medium text-gray-700 mb-2">
                    ID Number *
                  </label>
                  <input
                    type="text"
                    id="identificationNumber"
                    name="identificationNumber"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter ID number"
                  />
                  {actionData?.errors?.identificationNumber && (
                    <p className="mt-1 text-sm text-red-600">{actionData.errors.identificationNumber}</p>
                  )}
                </div>
              </div>

              {/* Address */}
              <div>
                <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                  Address *
                </label>
                <textarea
                  id="address"
                  name="address"
                  required
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter complete address"
                />
                {actionData?.errors?.address && (
                  <p className="mt-1 text-sm text-red-600">{actionData.errors.address}</p>
                )}
              </div>

              {/* Whom to Meet */}
              <div>
                <label htmlFor="whomToMeet" className="block text-sm font-medium text-gray-700 mb-2">
                  Whom to Meet *
                </label>
                <input
                  type="text"
                  id="whomToMeet"
                  name="whomToMeet"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter the name of the person to meet"
                />
                {actionData?.errors?.whomToMeet && (
                  <p className="mt-1 text-sm text-red-600">{actionData.errors.whomToMeet}</p>
                )}
              </div>

              {/* Purpose of Visit */}
              <div>
                <label htmlFor="purposeOfVisit" className="block text-sm font-medium text-gray-700 mb-2">
                  Purpose of Visit *
                </label>
                <textarea
                  id="purposeOfVisit"
                  name="purposeOfVisit"
                  required
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Describe the purpose of visit"
                />
                {actionData?.errors?.purposeOfVisit && (
                  <p className="mt-1 text-sm text-red-600">{actionData.errors.purposeOfVisit}</p>
                )}
              </div>

              {/* Photo Capture Section */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Visitor Photo (Optional)
                </label>
                <PhotoCapture
                  onPhotoCapture={handlePhotoCapture}
                  currentPhoto={capturedPhoto}
                />
                <input
                  type="hidden"
                  name="photoData"
                  value={capturedPhoto?.dataUrl || ""}
                />
              </div>

              {/* Submit Button */}
              <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => window.history.back()}
                  className="px-6 py-3 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150 flex items-center"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating Gate Pass...
                    </>
                  ) : (
                    "Create Gate Pass"
                  )}
                </button>
              </div>
            </Form>
          </div>
        </div>
      </main>
    </div>
  );
}