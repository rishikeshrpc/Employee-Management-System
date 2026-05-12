import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { Camera, MapPin, Clock } from 'lucide-react';

const AttendancePage = () => {
  const [todayStatus, setTodayStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCamera, setShowCamera] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const [location, setLocation] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    fetchTodayStatus();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const fetchTodayStatus = async () => {
    try {
      const res = await axiosInstance.get('/attendance/today');
      setTodayStatus(res.data.data.attendance);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const startCamera = async () => {
    setShowCamera(true);
    setImageSrc(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => toast.error('Please enable location services for attendance.')
      );
    } catch (err) {
      toast.error('Camera access denied or unavailable.');
      setShowCamera(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      context.drawImage(videoRef.current, 0, 0, 320, 240);
      const dataUrl = canvasRef.current.toDataURL('image/jpeg');
      setImageSrc(dataUrl);
      stopCamera();
    }
  };

  const submitAttendance = async (type) => {
    if (!imageSrc || !location) {
      return toast.error('Photo and location are required.');
    }
    
    setSubmitting(true);
    try {
      const blob = await (await fetch(imageSrc)).blob();
      const formData = new FormData();
      formData.append('selfie', blob, 'selfie.jpg');
      formData.append('latitude', location.lat);
      formData.append('longitude', location.lng);

      const endpoint = type === 'in' ? '/attendance/check-in' : '/attendance/check-out';
      const res = await axiosInstance.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      if (res.data.data.warning) {
        toast.error(res.data.data.warning, { duration: 5000 });
      }
      toast.success(res.data.message);
      fetchTodayStatus();
      setImageSrc(null);
      setLocation(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit attendance');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800">Attendance</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Today's Status</h2>
        
        {todayStatus ? (
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1 bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500 flex items-center gap-2"><Clock size={16}/> Check-in Time</p>
              <p className="text-xl font-bold mt-1 text-gray-800">
                {new Date(todayStatus.check_in_time).toLocaleTimeString()}
              </p>
            </div>
            <div className="flex-1 bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500 flex items-center gap-2"><Clock size={16}/> Check-out Time</p>
              <p className="text-xl font-bold mt-1 text-gray-800">
                {todayStatus.check_out_time ? new Date(todayStatus.check_out_time).toLocaleTimeString() : 'Not checked out yet'}
              </p>
            </div>
            <div className="flex-1 bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500 flex items-center gap-2"><Clock size={16}/> Working Hours</p>
              <p className="text-xl font-bold mt-1 text-gray-800">
                {todayStatus.working_hours ? `${todayStatus.working_hours} hrs` : '-'}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-gray-500 bg-gray-50 p-6 rounded-lg text-center">
            You haven't checked in today.
          </div>
        )}

        <div className="mt-8">
          {!showCamera && !imageSrc && (
            <button 
              onClick={startCamera} 
              disabled={todayStatus?.check_out_time}
              className={`flex items-center justify-center gap-2 w-full md:w-auto px-6 py-3 rounded-lg font-semibold text-white transition ${todayStatus?.check_out_time ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
            >
              <Camera size={20} />
              {todayStatus ? 'Mark Check-Out' : 'Mark Check-In'}
            </button>
          )}

          {showCamera && (
            <div className="mt-4 border rounded-lg p-4 bg-gray-50">
              <video ref={videoRef} autoPlay playsInline className="w-full max-w-sm mx-auto rounded-lg shadow-sm" width="320" height="240"></video>
              <canvas ref={canvasRef} width="320" height="240" className="hidden"></canvas>
              <div className="flex justify-center gap-4 mt-4">
                <button onClick={capturePhoto} className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700">Capture</button>
                <button onClick={stopCamera} className="bg-red-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-red-600">Cancel</button>
              </div>
            </div>
          )}

          {imageSrc && (
            <div className="mt-4 border rounded-lg p-4 bg-gray-50 text-center">
              <img src={imageSrc} alt="Selfie Preview" className="mx-auto rounded-lg shadow-sm border" />
              {location && (
                <p className="text-sm text-gray-600 mt-2 flex items-center justify-center gap-1">
                  <MapPin size={16} /> Lat: {location.lat.toFixed(4)}, Lng: {location.lng.toFixed(4)}
                </p>
              )}
              <div className="flex justify-center gap-4 mt-4">
                <button 
                  onClick={() => submitAttendance(todayStatus ? 'out' : 'in')} 
                  disabled={submitting}
                  className="bg-indigo-600 text-white px-8 py-2 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : (todayStatus ? 'Submit Check-Out' : 'Submit Check-In')}
                </button>
                <button onClick={() => setImageSrc(null)} disabled={submitting} className="bg-gray-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-gray-600">Retake</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttendancePage;
