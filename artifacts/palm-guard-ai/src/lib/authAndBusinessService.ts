import axios from 'axios';

// إنشاء الـ Client الأساسي وبياخد الـ URL من ملف الـ env
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// في authAndBusinessService.ts
export const logout = () => {
  localStorage.removeItem('palmguard_token');
  window.location.href = '/login';
};
// Interceptor عشان لو فيه Token متسيف في الجهاز يتبعت تلقائي مع الـ Requests
apiClient.interceptors.request.use((config) => {
const token=localStorage.getItem('palmguard_token'); // ← غير دي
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
  if (response.data && response.data.tooken) {
    localStorage.setItem('palmguard_token', response.data.tooken);
  }
  return response.data;
};

// دالة إنشاء حساب جديد (Register)
export const registerUser = async (registerData: any) => {
  const response = await apiClient.post('/api/Authentication/Register', registerData);
  if (response.data && response.data.tooken) {
    localStorage.setItem('palmguard_token', response.data.tooken);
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
// ==========================================
// 3. خدمات الـ Business (التنبؤ بالأمراض)
// ==========================================

/**
 * دالة إرسال خصائص النخلة للتنبؤ بالمرض
 * @param data - كائن يحتوي على الخصائص الزراعية و palmId (اختياري)
 */
export const predictByFeatures = async (data: any) => {
  // نقوم بإرسال البيانات كـ JSON (Body)
  // السيرفر يستقبلها في inputDto
  const response = await apiClient.post('/api/User/PredictByFeatures', data);
  return response.data;
};

// ======================================
// 3. خدمات الـ Palms
// ======================================
// API 2 - آخر فحص لكل نخلة
export const getLastPalms = async () => {
  const response = await apiClient.get('/api/User/Lastpalms');
  return response.data;
};

// API 3 - كل الفحوصات
export const getAllPalms = async () => {
  const response = await apiClient.get('/api/User/palms');
  return response.data;
};

// =====================================
// 4. خدمات Power BI Report
// =====================================

export const getEmbedReport = async () => {
  const response = await apiClient.get('/api/Busniess/GetReport');
  return response.data;
};