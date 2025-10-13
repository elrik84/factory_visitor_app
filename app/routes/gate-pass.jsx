import { json, redirect } from "@remix-run/node";
import { Form, useActionData, useLoaderData, useNavigation } from "@remix-run/react";
import { requireAdmin } from "~/session.server";
import { createVisitor } from "~/models/visitor.server";
import { createGatePass } from "~/models/gatepass.server";
import { getPersonnelByName, createPersonnel } from "~/models/personnel.server";
import Navigation from "~/components/Navigation";
import PhotoCapture from "~/components/PhotoCapture";
import Toast from "~/components/Toast";
import { useState } from "react";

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

  const errors = {};

  if (!date) errors.date = "Date is required";
  if (!fullName) errors.fullName = "Full name is required";
  if (!mobileNumber) errors.mobileNumber = "Mobile number is required";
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
  const [idType, setIdType] = useState("");
  const [mobileError, setMobileError] = useState("");
  const [idNumberError, setIdNumberError] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [idNumber, setIdNumber] = useState("");

  const isSubmitting = navigation.state === "submitting";

  const handlePhotoCapture = (photoData) => {
    setCapturedPhoto(photoData);
  };

  const handleMobileChange = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Remove non-digits
    if (value.length > 10) {
      setMobileError("Mobile number cannot exceed 10 digits");
      return;
    }
    setMobileNumber(value);
    setMobileError("");
  };

  const getIdNumberLimits = (type) => {
    switch (type) {
      case "Aadhar Card":
        return { min: 12, max: 12, name: "Aadhaar" };
      case "PAN Card":
        return { min: 10, max: 10, name: "PAN" };
      case "Driving License":
        return { min: 15, max: 16, name: "Driving License" };
      case "Passport":
        return { min: 8, max: 8, name: "Passport" };
      case "Voter ID":
        return { min: 10, max: 10, name: "Voter ID" };
      default:
        return null;
    }
  };

  const handleIdNumberChange = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Remove non-digits for most ID types
    const limits = getIdNumberLimits(idType);
    
    if (!limits) {
      setIdNumber(value);
      setIdNumberError("");
      return;
    }

    if (value.length > limits.max) {
      setIdNumberError(`${limits.name} number cannot exceed ${limits.max} digits`);
      return;
    }

    setIdNumber(value);
    
    if (value.length > 0 && value.length < limits.min) {
      setIdNumberError(`${limits.name} number must be ${limits.min === limits.max ? limits.min : `${limits.min}-${limits.max}`} digits`);
    } else {
      setIdNumberError("");
    }
  };

  const handleIdTypeChange = (e) => {
    const newIdType = e.target.value;
    setIdType(newIdType);
    setIdNumber("");
    setIdNumberError("");
  };

  return (
    <div className="min-h-screen bg-background">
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
        {/* Hero Section */}
        <div className="bg-gradient-to-b from-background to-muted/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
            <div className="text-center space-y-4">
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
                  Create Gate Pass
                </h1>
              </div>
              <p className="text-base text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                Fill in visitor details for factory entry
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-card shadow-xl rounded-xl border border-border overflow-hidden">
            <Form method="post" className="p-8 space-y-8">
              {actionData?.errors?.general && (
                <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                  <div className="flex">
                    <svg className="h-5 w-5 text-destructive" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <div className="ml-3">
                      <p className="text-sm text-destructive">{actionData.errors.general}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="hidden grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="date" className="text-sm font-medium text-foreground">
                    Date *
                  </label>
                  <input
                    type="date"
                    id="date"
                    name="date"
                    required
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                  {actionData?.errors?.date && (
                    <p className="text-sm text-destructive">{actionData.errors.date}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="timeIn" className="text-sm font-medium text-foreground">
                    Time In *
                  </label>
                  <input
                    type="time"
                    id="timeIn"
                    name="timeIn"
                    required
                    defaultValue={new Date().toTimeString().slice(0, 5)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                  {actionData?.errors?.timeIn && (
                    <p className="text-sm text-destructive">{actionData.errors.timeIn}</p>
                  )}
                </div>
              </div>

              {/* Visitor Name */}
              <div className="space-y-2">
                <label htmlFor="fullName" className="text-sm font-medium text-foreground">
                  Visitor Name *
                </label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  required
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Enter visitor's full name"
                />
                {actionData?.errors?.fullName && (
                  <p className="text-sm text-destructive">{actionData.errors.fullName}</p>
                )}
              </div>

              {/* Mobile Number */}
              <div className="space-y-2">
                <label htmlFor="mobileNumber" className="text-sm font-medium text-foreground">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  id="mobileNumber"
                  name="mobileNumber"
                  required
                  value={mobileNumber}
                  onChange={handleMobileChange}
                  pattern="[0-9]{10}"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="10-digit mobile number"
                />
                {(mobileError || actionData?.errors?.mobileNumber) && (
                  <p className="text-sm text-destructive">{mobileError || actionData.errors.mobileNumber}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* ID Type */}
                <div className="space-y-2">
                  <label htmlFor="identificationType" className="text-sm font-medium text-foreground">
                    ID Type *
                  </label>
                  <select
                    id="identificationType"
                    name="identificationType"
                    required
                    value={idType}
                    onChange={handleIdTypeChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select ID Type</option>
                    <option value="Aadhar Card">Aadhar Card</option>
                    <option value="PAN Card">PAN Card</option>
                    <option value="Driving License">Driving License</option>
                    <option value="Passport">Passport</option>
                    <option value="Voter ID">Voter ID</option>
                    <option value="None">None</option>
                  </select>
                  {actionData?.errors?.identificationType && (
                    <p className="text-sm text-destructive">{actionData.errors.identificationType}</p>
                  )}
                </div>

                {/* ID Number */}
                <div className="space-y-2">
                  <label htmlFor="identificationNumber" className="text-sm font-medium text-foreground">
                    ID Number {idType && idType !== "None" && "*"}
                  </label>
                  <input
                    type="text"
                    id="identificationNumber"
                    name="identificationNumber"
                    disabled={idType === "None"}
                    required={idType !== "None"}
                    value={idNumber}
                    onChange={handleIdNumberChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder={idType && idType !== "None" ? `Enter ${getIdNumberLimits(idType)?.name || "ID"} number` : "Enter ID number"}
                  />
                  {(idNumberError || actionData?.errors?.identificationNumber) && (
                    <p className="text-sm text-destructive">{idNumberError || actionData.errors.identificationNumber}</p>
                  )}
                </div>
              </div>

              {/* Address */}
              <div className="space-y-2">
                <label htmlFor="address" className="text-sm font-medium text-foreground">
                  Address *
                </label>
                <textarea
                  id="address"
                  name="address"
                  required
                  rows={3}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Enter complete address"
                />
                {actionData?.errors?.address && (
                  <p className="text-sm text-destructive">{actionData.errors.address}</p>
                )}
              </div>

              {/* Whom to Meet */}
              <div className="space-y-2">
                <label htmlFor="whomToMeet" className="text-sm font-medium text-foreground">
                  Whom to Meet *
                </label>
                <input
                  type="text"
                  id="whomToMeet"
                  name="whomToMeet"
                  required
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Enter the name of the person to meet"
                />
                {actionData?.errors?.whomToMeet && (
                  <p className="text-sm text-destructive">{actionData.errors.whomToMeet}</p>
                )}
              </div>

              {/* Purpose of Visit */}
              <div className="space-y-2">
                <label htmlFor="purposeOfVisit" className="text-sm font-medium text-foreground">
                  Purpose of Visit *
                </label>
                <textarea
                  id="purposeOfVisit"
                  name="purposeOfVisit"
                  required
                  rows={2}
                  className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Describe the purpose of visit"
                />
                {actionData?.errors?.purposeOfVisit && (
                  <p className="text-sm text-destructive">{actionData.errors.purposeOfVisit}</p>
                )}
              </div>

              {/* Photo Capture Section */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Visitor Photo
                </label>
                <div className="rounded-lg border border-input bg-muted/20 p-4">
                  <PhotoCapture
                    onPhotoCapture={handlePhotoCapture}
                    currentPhoto={capturedPhoto}
                  />
                </div>
                <input
                  type="hidden"
                  name="photoData"
                  value={capturedPhoto?.dataUrl || ""}
                />
              </div>

              {/* Submit Button */}
              <div className="flex justify-end space-x-4 pt-8 border-t border-border">
                <button
                  type="button"
                  onClick={() => window.history.back()}
                  className="inline-flex items-center justify-center rounded-md border border-input bg-background px-6 py-3 text-sm font-medium text-foreground shadow-sm hover:bg-accent hover:text-accent-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="text-white/90 leading-[1] inline-flex items-center justify-center gap-3 bg-black/90 hover:text-white backdrop-blur-sm hover:bg-black/50 px-[26px] py-[14px] rounded-xl text-[16px] font-medium transition-all duration-300 ease-in-out border border-white/10 hover:border-white/30 shadow-md hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating Gate Pass...
                    </>
                  ) : (
                    <>
                      Create Gate Pass
                      <svg
                        className="w-[20px] h-[20px] leading-[1]"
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
                    </>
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