import axios from 'axios';

const API_BASE_URL = 'http://localhost:3010';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Interceptor pour ajouter le token JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor pour gérer les erreurs de réponse
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide, déconnexion automatique
      localStorage.removeItem('token');
      window.location.reload(); // Recharger la page pour revenir au login
    }
    return Promise.reject(error);
  }
);

// Services d'authentification
export const authService = {
  login: async (login, password) => {
    const response = await api.post('/auth', { login, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },
  
  register: async (fullname, login, password) => {
    const response = await api.post('/auth/create', { fullname, login, password });
    return response.data;
  },
  
  logout: () => {
    localStorage.removeItem('token');
  },
  
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  }
};

// Services des tâches
export const taskService = {
  getAllTasks: async (page = 1, limit = 10) => {
    const response = await api.get(`/tasks?page=${page}&limit=${limit}`);
    return response.data; // { tasks, total, page, limit, totalPages }
  },

  getAllTasksInApp: async (page = 1, limit = 10) => {
    const response = await api.get(`/tasks/all?page=${page}&limit=${limit}`);
    return response.data; // { tasks, total, page, limit, totalPages }
  },

  getTaskById: async (id) => {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
  },

  createTask: async (taskData) => {
   const formData = new FormData();
   formData.append('libelle', taskData.libelle);
   formData.append('description', taskData.description);
   formData.append('status', taskData.status);
   if (taskData.userId) {
     formData.append('userId', taskData.userId);
   }
   if (taskData.startDate) {
     formData.append('startDate', taskData.startDate);
   }
   if (taskData.endDate) {
     formData.append('endDate', taskData.endDate);
   }
   if (taskData.photo) {
     formData.append('photo', taskData.photo);
   }
   if (taskData.audio) {
     // Créer un fichier avec un nom approprié pour que multer puisse déterminer l'extension
     const audioFile = new File([taskData.audio], 'recording.wav', { type: 'audio/wav' });
     formData.append('audio', audioFile);
   }

   const response = await api.post('/tasks', formData, {
     headers: {
       'Content-Type': 'multipart/form-data'
     }
   });
   return response.data;
 },

  updateTask: async (id, taskData) => {
   // Si on a un fichier photo ou audio, utiliser FormData
   if ((taskData.photo && taskData.photo instanceof File) || (taskData.audio && taskData.audio instanceof Blob)) {
     const formData = new FormData();
     formData.append('libelle', taskData.libelle);
     formData.append('description', taskData.description);
     formData.append('status', taskData.status);
     if (taskData.userId) {
       formData.append('userId', taskData.userId);
     }
     if (taskData.startDate) {
       formData.append('startDate', taskData.startDate);
     }
     if (taskData.endDate) {
       formData.append('endDate', taskData.endDate);
     }
     if (taskData.photo && taskData.photo instanceof File) {
       formData.append('photo', taskData.photo);
     }
     if (taskData.audio && taskData.audio instanceof Blob) {
       const audioFile = new File([taskData.audio], 'recording.wav', { type: 'audio/wav' });
       formData.append('audio', audioFile);
     }

     const response = await api.put(`/tasks/${id}`, formData, {
       headers: {
         'Content-Type': 'multipart/form-data'
       }
     });
     return response.data;
   } else {
     // Supprimer photo et audio des données si elles n'existent pas
     const { photo, audio, ...dataToSend } = taskData;
     // Inclure les dates dans les données JSON
     if (taskData.startDate) {
       dataToSend.startDate = taskData.startDate;
     }
     if (taskData.endDate) {
       dataToSend.endDate = taskData.endDate;
     }
     // Sinon, envoyer les données JSON normales
     const response = await api.put(`/tasks/${id}`, dataToSend);
     return response.data;
   }
 },

  deleteTask: async (id) => {
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
  },

  delegateTask: async (taskId, userId) => {
    const response = await api.post(`/tasks/${taskId}/delegate/${userId}`);
    return response.data;
  },

  getAssignees: async (taskId) => {
    const response = await api.get(`/tasks/${taskId}/assignees`);
    return response.data;
  },

  removeAssignee: async (taskId, userId) => {
    const response = await api.delete(`/tasks/${taskId}/assignee/${userId}`);
    return response.data;
  },

  getDelegatedTasks: async () => {
    const response = await api.get('/tasks/delegated');
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/tasks/stats');
    return response.data;
  }
};

// Services des utilisateurs
export const userService = {
  getAllUsers: async () => {
    const response = await api.get('/users');
    return response.data;
  },

  getUserById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  checkLoginAvailability: async (login) => {
    const response = await api.get('/users/check-login', { params: { login } });
    return response.data;
  }
};

// Services d'historique
export const historyService = {
  getAllHistory: async () => {
    const response = await api.get('/history');
    return response.data;
  }
};

// Services de notifications
export const notificationService = {
  getUnread: async () => {
    const response = await api.get('/notifications/unread');
    return response.data;
  },

  getAll: async () => {
    const response = await api.get('/notifications');
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await api.put(`/notifications/${id}/read`);
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await api.put('/notifications/mark-all-read');
    return response.data;
  }
};

export default api;
