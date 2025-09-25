import { useState, useEffect } from 'react';
import { authService, userService } from '../services/api';

const Login = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    login: '',
    password: '',
    fullname: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loginAvailable, setLoginAvailable] = useState(null);
  const [checkingLogin, setCheckingLogin] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    if (!isLogin && formData.login.trim().length > 0) {
      const checkLogin = async () => {
        setCheckingLogin(true);
        try {
          const result = await userService.checkLoginAvailability(formData.login.trim());
          setLoginAvailable(result.available);
        } catch (error) {
          console.error('Erreur lors de la vérification du login:', error);
          setLoginAvailable(null);
        }
        setCheckingLogin(false);
      };

      const timeoutId = setTimeout(checkLogin, 500); // Debounce 500ms
      return () => clearTimeout(timeoutId);
    } else {
      setLoginAvailable(null);
    }
  }, [formData.login, isLogin]);

  const validateForm = () => {
    const errors = {};

    if (isLogin) {
      if (!formData.login || formData.login.trim() === '') {
        errors.login = 'Le nom d\'utilisateur est obligatoire';
      }
      if (!formData.password || formData.password.trim() === '') {
        errors.password = 'Le mot de passe est obligatoire';
      }
    } else {
      if (!formData.fullname || formData.fullname.trim() === '') {
        errors.fullname = 'Le nom complet est obligatoire';
      } else if (formData.fullname.trim().length < 4) {
        errors.fullname = 'Le nom complet doit contenir au moins 4 caractères';
      }
      if (!formData.login || formData.login.trim() === '') {
        errors.login = 'Le nom d\'utilisateur est obligatoire';
      } else if (loginAvailable === false) {
        errors.login = 'Ce nom d\'utilisateur est déjà pris';
      }
      if (!formData.password || formData.password.length < 6) {
        errors.password = 'Le mot de passe doit contenir au moins 6 caractères';
      }
      if (!formData.confirmPassword || formData.confirmPassword.trim() === '') {
        errors.confirmPassword = 'La confirmation du mot de passe est obligatoire';
      } else if (formData.confirmPassword !== formData.password) {
        errors.confirmPassword = 'Les mots de passe ne correspondent pas';
      }
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setFieldErrors({});

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        const response = await authService.login(formData.login, formData.password);
        onLogin(response);
      } else {
        await authService.register(formData.fullname, formData.login, formData.password);
        setIsLogin(true);
        setFormData({ login: '', password: '', fullname: '', confirmPassword: '' });
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Une erreur est survenue');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">My TodoList</h1>
          <p className="text-gray-600">Connectez-vous à votre espace</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom complet
              </label>
              <div className="relative">
                <input
                  name="fullname"
                  type="text"
                  // required={!isLogin}
                  className={`w-full px-4 py-3 pl-10 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    fieldErrors.fullname ? 'border-red-500' : 'border-gray-200'
                  }`}
                  placeholder="Votre nom complet"
                  value={formData.fullname}
                  onChange={handleChange}
                />
                <svg className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              {fieldErrors.fullname && (
                <p className="mt-1 text-sm text-red-600">{fieldErrors.fullname}</p>
              )}
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom d'utilisateur
            </label>
            <div className="relative">
              <input
                name="login"
                type="text"
                className={`w-full px-4 py-3 pl-10 pr-10 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                  fieldErrors.login ? 'border-red-500' : loginAvailable === false ? 'border-red-500' : loginAvailable === true ? 'border-green-500' : 'border-gray-200'
                }`}
                placeholder="Votre nom d'utilisateur"
                value={formData.login}
                onChange={handleChange}
              />
              <svg className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {checkingLogin && (
                <div className="absolute right-3 top-3.5 w-4 h-4">
                  <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                </div>
              )}
              {!checkingLogin && loginAvailable !== null && (
                <div className="absolute right-3 top-3.5 w-4 h-4">
                  {loginAvailable ? (
                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                </div>
              )}
            </div>
            {fieldErrors.login && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors.login}</p>
            )}
            {!fieldErrors.login && loginAvailable === false && (
              <p className="mt-1 text-sm text-red-600">Ce nom d'utilisateur est déjà pris</p>
            )}
            {!fieldErrors.login && loginAvailable === true && (
              <p className="mt-1 text-sm text-green-600">Nom d'utilisateur disponible</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mot de passe
            </label>
            <div className="relative">
              <input
                name="password"
                type="password"
                className={`w-full px-4 py-3 pl-10 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                  fieldErrors.password ? 'border-red-500' : 'border-gray-200'
                }`}
                placeholder="Votre mot de passe"
                value={formData.password}
                onChange={handleChange}
              />
              <svg className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors.password}</p>
            )}
          </div>

          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirmer le mot de passe
              </label>
              <div className="relative">
                <input
                  name="confirmPassword"
                  type="password"
                  className={`w-full px-4 py-3 pl-10 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    fieldErrors.confirmPassword ? 'border-red-500' : 'border-gray-200'
                  }`}
                  placeholder="Confirmez votre mot de passe"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
                <svg className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              {fieldErrors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">{fieldErrors.confirmPassword}</p>
              )}
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Chargement...' : (isLogin ? 'Se connecter' : 'Créer le compte')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? 'Mot de passe oublié ?' : 'Déjà un compte ? Se connecter'}
          </button>
        </div>

        <div className="mt-4 text-center">
          <button
            type="button"
            className="text-blue-600 hover:text-blue-700 text-sm"
            onClick={() => {
              setIsLogin(!isLogin);
              setFormData({ login: '', password: '', fullname: '', confirmPassword: '' });
            }}
          >
            {isLogin ? "Pas encore de compte ? S'inscrire" : 'Retour à la connexion'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
