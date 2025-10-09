// PhotoCapture.jsx
import { useState, useRef, useEffect } from "react";

export default function PhotoCapture({ onPhotoCapture, currentPhoto }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [stream, setStream] = useState(null);
    const [capturedPhoto, setCapturedPhoto] = useState(currentPhoto || null);
    const [cameraError, setCameraError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [captureMode, setCaptureMode] = useState("camera"); // "camera" or "upload"
    const [validationError, setValidationError] = useState(null);

    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const fileInputRef = useRef(null);

    // Attach stream to video element when both are available
    useEffect(() => {
        if (stream && videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.oncanplay = () => {
                videoRef.current.play().catch(err => {
                    console.error("Video play error:", err);
                    setCameraError("Failed to start video playback.");
                });
            };
        }
    }, [stream]);

    // Image validation constants
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    const ALLOWED_FORMATS = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    // Validate image file
    const validateImage = (file) => {
        if (!file) return "No file selected";

        if (!ALLOWED_FORMATS.includes(file.type)) {
            return "Please select a valid image format (JPEG, PNG, or WebP)";
        }

        if (file.size > MAX_FILE_SIZE) {
            return "Image size must be less than 5MB";
        }

        return null;
    };

    // Start camera stream
    const startCamera = async () => {
        setIsLoading(true);
        setCameraError(null);

        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: "user"
                }
            });

            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                videoRef.current.oncanplay = () => {
                    videoRef.current.play().catch(err => {
                        console.error("Video play error:", err);
                        setCameraError("Failed to start video playback.");
                    });
                };
            }
            setCaptureMode("camera");
        } catch (error) {
            console.error("Camera access error:", error);
            setCameraError(getErrorMessage(error));
            setCaptureMode("upload");
        } finally {
            setIsLoading(false);
        }
    };

    // Get user-friendly error message
    const getErrorMessage = (error) => {
        switch (error.name) {
            case "NotAllowedError":
                return "Camera access denied. Please allow camera permissions or use file upload.";
            case "NotFoundError":
                return "No camera found. Please use file upload option.";
            case "NotReadableError":
                return "Camera is being used by another application. Please use file upload.";
            default:
                return "Camera not available. Please use file upload option.";
        }
    };

    // Stop camera stream
    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    };

    // Capture photo from camera
    const capturePhoto = () => {
        if (!videoRef.current || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const video = videoRef.current;
        const context = canvas.getContext('2d');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0);

        canvas.toBlob((blob) => {
            if (blob) {
                const file = new File([blob], 'captured-photo.jpg', { type: 'image/jpeg' });
                const validationResult = validateImage(file);

                if (validationResult) {
                    setValidationError(validationResult);
                    return;
                }

                const reader = new FileReader();
                reader.onload = (e) => {
                    const photoData = {
                        file: file,
                        dataUrl: e.target.result,
                        source: 'camera'
                    };
                    setCapturedPhoto(photoData);
                    onPhotoCapture(photoData);
                    setValidationError(null);
                };
                reader.readAsDataURL(file);
            }
        }, 'image/jpeg', 0.8);
    };

    // Handle file upload
    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const validationResult = validateImage(file);
        if (validationResult) {
            setValidationError(validationResult);
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const photoData = {
                file: file,
                dataUrl: e.target.result,
                source: 'upload'
            };
            setCapturedPhoto(photoData);
            onPhotoCapture(photoData);
            setValidationError(null);
            setIsModalOpen(false);
        };
        reader.readAsDataURL(file);
    };

    // Open modal and try camera first
    const openModal = () => {
        setIsModalOpen(true);
        setValidationError(null);
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            startCamera();
        } else {
            setCameraError("Camera not supported on this device. Please use file upload.");
            setCaptureMode("upload");
        }
    };

    // Close modal and cleanup
    const closeModal = () => {
        setIsModalOpen(false);
        stopCamera();
        setCameraError(null);
        setValidationError(null);
    };

    // Remove captured photo
    const removePhoto = () => {
        setCapturedPhoto(null);
        onPhotoCapture(null);
    };

    // Retake photo
    const retakePhoto = () => {
        setCapturedPhoto(null);
        openModal();
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopCamera();
        };
    }, []);

    return (
        <div className="space-y-4">
            {/* Photo Preview or Capture Button */}
            {capturedPhoto ? (
                <div className="space-y-3">
                    <div className="relative inline-block">
                        <img
                            src={capturedPhoto.dataUrl}
                            alt="Captured visitor"
                            className="w-32 h-32 object-cover rounded-lg border-2 border-gray-300"
                        />
                        <div className="absolute -top-2 -right-2 flex space-x-1">
                            <button
                                type="button"
                                onClick={retakePhoto}
                                className="bg-blue-500 text-white rounded-full p-1 hover:bg-blue-600 transition-colors"
                                title="Retake photo"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                            </button>
                            <button
                                type="button"
                                onClick={removePhoto}
                                className="bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                                title="Remove photo"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    <p className="text-sm text-gray-600">
                        Photo captured from {capturedPhoto.source === 'camera' ? 'camera' : 'file upload'}
                    </p>
                </div>
            ) : (
                <div className="space-y-2">
                    <button
                        type="button"
                        onClick={openModal}
                        className="flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors"
                    >
                        <svg className="w-6 h-6 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="text-gray-600">Capture Visitor Photo</span>
                    </button>
                    <p className="text-xs text-gray-500 text-center">
                        Optional: Take a photo or upload an image (JPEG, PNG, WebP • Max 5MB)
                    </p>
                </div>
            )}

            {/* Photo Capture Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">
                                    Capture Visitor Photo
                                </h3>
                                <button
                                    onClick={closeModal}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            {/* Mode Selection */}
                            <div className="flex space-x-2 mb-4">
                                <button
                                    onClick={() => {
                                        setCaptureMode("camera");
                                        if (!stream && !cameraError) startCamera();
                                    }}
                                    className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${captureMode === "camera"
                                        ? "bg-blue-100 text-blue-700 border border-blue-300"
                                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                        }`}
                                    disabled={isLoading}
                                >
                                    📷 Camera
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setCaptureMode("upload")}
                                    className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${captureMode === "upload"
                                        ? "bg-blue-100 text-blue-700 border border-blue-300"
                                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                        }`}
                                >
                                    📁 Upload
                                </button>
                            </div>

                            {/* Error Messages */}
                            {(cameraError || validationError) && (
                                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                                    <p className="text-sm text-red-600">
                                        {validationError || cameraError}
                                    </p>
                                </div>
                            )}

                            {/* Camera Mode */}
                            {captureMode === "camera" && (
                                <div className="space-y-4">
                                    {isLoading && (
                                        <div className="flex items-center justify-center py-8">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                            <span className="ml-2 text-gray-600">Starting camera...</span>
                                        </div>
                                    )}

                                    {stream && !isLoading && (
                                        <div className="space-y-4">
                                            <div className="relative">
                                                <video
                                                    ref={videoRef}
                                                    autoPlay
                                                    playsInline
                                                    muted
                                                    className="w-full rounded-lg bg-gray-100"
                                                    onCanPlay={() => setIsLoading(false)}
                                                />
                                                <div className="absolute inset-0 border-2 border-dashed border-white opacity-50 rounded-lg pointer-events-none"></div>
                                            </div>

                                            <div className="flex justify-center space-x-3">
                                                <button
                                                    type="button"
                                                    onClick={capturePhoto}
                                                    className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center"
                                                >
                                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                                    </svg>
                                                    Capture Photo
                                                </button>
                                            </div>

                                            <p className="text-xs text-gray-500 text-center">
                                                Position the visitor's face within the frame and click capture
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Upload Mode */}
                            {captureMode === "upload" && (
                                <div className="space-y-4">
                                    <div
                                        onClick={() => fileInputRef.current?.click()}
                                        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
                                    >
                                        <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>
                                        <p className="text-gray-600 font-medium">Click to select image</p>
                                        <p className="text-sm text-gray-500 mt-1">
                                            JPEG, PNG, or WebP • Max 5MB
                                        </p>
                                    </div>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/jpeg,image/jpg,image/png,image/webp"
                                        onChange={handleFileUpload}
                                        className="hidden"
                                    />
                                </div>
                            )}

                            {/* Instructions */}
                            <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-md">
                                <h4 className="text-sm font-medium text-blue-800 mb-1">Instructions:</h4>
                                <ul className="text-xs text-blue-700 space-y-1">
                                    <li>• Camera: Allow camera access for live photo capture</li>
                                    <li>• Upload: Select an existing image from your device</li>
                                    <li>• Photo is optional - you can skip if not available</li>
                                    <li>• Ensure good lighting for clear identification</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Hidden canvas for photo capture */}
            <canvas ref={canvasRef} className="hidden" />
        </div>
    );
}