import axios from 'axios';

// إنشاء الـ Client الأساسي وبياخد الـ URL من ملف الـ env
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor عشان لو فيه Token متسيف في الجهاز يتبعت تلقائي مع الـ Requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ==========================================
// 1. خدمات الـ Authentication (Login / Register)
// ==========================================

// دالة تسجيل الدخول (Login)
export const loginUser = async (loginData: any) => {
  const response = await apiClient.post('/api/Authentication/login', loginData);
  // لو الـ backend بيرجع لك Token، تقدر تسيفه هنا علطول في الـ LocalStorage
  if (response.data && response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

// دالة إنشاء حساب جديد (Register)
export const registerUser = async (registerData: any) => {
  const response = await apiClient.post('/api/Authentication/Register', registerData);
  if (response.data && response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

// ==========================================
// 2. خدمات الـ Business (Upload Image)
// ==========================================

// دالة رفع الصور (لأن رفع الصور بيحتاج FormData مش JSON عادي)
export const uploadImage = async (imageFile: File) => {
  const formData = new FormData();
  formData.append('formFile', imageFile); // تأكد إن كلمة 'image' هي نفس اسم الـ Parameter المتوقع في الـ C# Controller

  const response = await apiClient.post('/api/Busniess/UploadImage', formData, {
    headers: {
      'Content-Type': 'multipart/form-data', // مهم جداً عشان الـ Backend يعرف إن دي صورة/ملف
    },
  });
  return response.data;
};