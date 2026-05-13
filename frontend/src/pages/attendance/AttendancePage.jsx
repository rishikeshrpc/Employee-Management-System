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
    <div className="space-y-6 page-enter max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
            <Clock size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">
              Attendance
            </h1>
            <p className="text-sm text-slate-500">
              Mark your check-in or check-out
            </p>
          </div>
        </div>
        {todayStatus && (
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200/60 w-fit">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-sm font-semibold text-emerald-700">
              Checked in · {todayStatus.check_in_time || todayStatus.status}
            </span>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        {!showCamera && !imageSrc && (
          <button 
            onClick={startCamera} 
            disabled={todayStatus?.check_out_time}
            className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-sm active:scale-95 disabled:opacity-50 w-full md:w-auto ${todayStatus?.check_out_time ? 'bg-gray-400 text-white cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
          >
            <Camera size={20} />
            {todayStatus ? 'Mark Check-Out' : 'Mark Check-In'}
          </button>
        )}

        {showCamera && (
          <div className="mt-4">
            <div className="rounded-xl overflow-hidden bg-slate-950 aspect-video w-full max-w-sm mx-auto flex items-center justify-center">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover"></video>
            </div>
            <canvas ref={canvasRef} width="320" height="240" className="hidden"></canvas>
            <div className="flex justify-center gap-4 mt-4">
              <button onClick={capturePhoto} className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-all shadow-sm active:scale-95 disabled:opacity-50">Capture</button>
              <button onClick={stopCamera} className="flex items-center justify-center gap-2 border border-slate-200 text-slate-600 px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-slate-50 transition-all active:scale-95">Cancel</button>
            </div>
          </div>
        )}

        {imageSrc && (
          <div className="mt-4 text-center">
            <div className="rounded-xl overflow-hidden aspect-video w-full max-w-sm mx-auto flex items-center justify-center bg-slate-100">
              <img src={imageSrc} alt="Selfie Preview" className="w-full h-full object-cover" />
            </div>
            {location && (
              <p className="text-sm text-gray-600 mt-2 flex items-center justify-center gap-1">
                <MapPin size={16} /> Lat: {location.lat.toFixed(4)}, Lng: {location.lng.toFixed(4)}
              </p>
            )}
            <div className="flex justify-center gap-4 mt-4">
              <button 
                onClick={() => submitAttendance(todayStatus ? 'out' : 'in')} 
                disabled={submitting}
                className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-all shadow-sm active:scale-95 disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : (todayStatus ? 'Submit Check-Out' : 'Submit Check-In')}
              </button>
              <button onClick={() => setImageSrc(null)} disabled={submitting} className="flex items-center justify-center gap-2 border border-slate-200 text-slate-600 px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-slate-50 transition-all active:scale-95">Retake</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendancePage;
