import { useState, useEffect } from 'react';
import Button from './ui/Button';
import ImagePreview from './ui/ImagePreview';
import RecordRTC from 'recordrtc';

const TaskForm = ({ task, users = [], user, isOwner = true, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    libelle: task?.libelle || '',
    description: task?.description || '',
    status: task?.status || 'A_FAIRE',
    userId: task?.userId || user?.id || '',
    photo: null,
    audio: null,
    startDate: task?.startDate ? new Date(task.startDate).toISOString().slice(0, 16) : '',
    endDate: task?.endDate ? new Date(task.endDate).toISOString().slice(0, 16) : ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [imagePreview, setImagePreview] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [mediaRecorder, setMediaRecorder] = useState(null);

  useEffect(() => {
    if (formData.photo && formData.photo instanceof File) {
      const url = URL.createObjectURL(formData.photo);
      setImagePreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setImagePreview(null);
    }
  }, [formData.photo]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'file' ? files[0] : value
    }));
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new RecordRTC(stream, {
        type: 'audio',
        mimeType: 'audio/wav',
        recorderType: RecordRTC.StereoAudioRecorder
      });

      recorder.startRecording();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (error) {
      console.error('Erreur lors du démarrage de l\'enregistrement:', error);
      setError('Impossible d\'accéder au microphone');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stopRecording(() => {
        const blob = mediaRecorder.getBlob();
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        setFormData(prev => ({ ...prev, audio: blob }));

        // Arrêter les tracks
        mediaRecorder.getInternalRecorder().getAudioTracks().forEach(track => track.stop());
      });
      setIsRecording(false);
    }
  };

  const clearAudio = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl(null);
    setFormData(prev => ({ ...prev, audio: null }));
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.libelle || formData.libelle.trim() === '') {
      errors.libelle = 'Le titre de la tâche est obligatoire';
    }

    if (!formData.description || formData.description.trim() === '') {
      errors.description = 'La description de la tâche est obligatoire';
    }

    if (!task && !formData.userId) {
      errors.userId = 'Veuillez sélectionner un utilisateur';
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      // Pour les tâches déléguées, ne pas envoyer userId
      // Ne pas envoyer photo si aucune nouvelle image n'est sélectionnée
      let submitData = task && !isOwner ? { ...formData, userId: undefined } : { ...formData };
      if (!formData.photo) {
        delete submitData.photo; // Ne pas envoyer photo si null/undefined
      }
      await onSubmit(submitData);
    } catch (error) {
      console.error('Erreur:', error);
      setError(error.response?.data?.error || 'Une erreur inattendue s\'est produite');
    }

    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl shadow-lg max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            {task ? 'Modifier la tâche' : 'Nouvelle tâche'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded p-3">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Titre */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Titre
            </label>
            <input
              type="text"
              name="libelle"
              value={formData.libelle}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-900 ${
                fieldErrors.libelle ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Titre de la tâche"
            />
            {fieldErrors.libelle && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors.libelle}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-900 resize-none ${
                fieldErrors.description ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Description de la tâche"
            />
            {fieldErrors.description && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors.description}</p>
            )}
          </div>

          {/* Statut et Assigné sur la même ligne */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Statut
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-900"
              >
                <option value="A_FAIRE">À faire</option>
                <option value="EN_COURS">En cours</option>
                <option value="TERMINEE">Terminée</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Assigné à
              </label>
              <select
                name="userId"
                value={formData.userId}
                onChange={handleChange}
                disabled={task && !isOwner}
                className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-900 ${
                  fieldErrors.userId ? 'border-red-500' : 'border-gray-300'
                } ${task && !isOwner ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              >
                <option value="">Sélectionner un utilisateur</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.fullname}
                  </option>
                ))}
              </select>
              {fieldErrors.userId && (
                <p className="mt-1 text-sm text-red-600">{fieldErrors.userId}</p>
              )}
            </div>
          </div>

          {/* Dates sur la même ligne */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date de début (optionnel)
              </label>
              <input
                type="datetime-local"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date de fin (optionnel)
              </label>
              <input
                type="datetime-local"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-900"
              />
            </div>
          </div>

          {/* Photo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Image (optionnel)
            </label>
            {task?.photo && (
              <div className="mb-2">
                <ImagePreview
                  src={`http://localhost:3010${task.photo}`}
                  alt="Image actuelle"
                  size="md"
                />
                <p className="text-xs text-gray-500 mt-1">Image actuelle</p>
              </div>
            )}
            <input
              type="file"
              name="photo"
              onChange={handleChange}
              accept="image/*"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-900"
            />
            {imagePreview && (
              <div className="mt-2">
                <ImagePreview
                  src={imagePreview}
                  alt="Nouvelle image"
                  size="md"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.photo.name || 'Nouvelle image sélectionnée'}
                </p>
              </div>
            )}
          </div>

          {/* Audio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Enregistrement vocal (optionnel)
            </label>
            {task?.audio && (
              <div className="mb-2">
                <audio controls src={`http://localhost:3010${task.audio}`} className="w-full" />
                <p className="text-xs text-gray-500 mt-1">Audio actuel</p>
              </div>
            )}
            <div className="flex space-x-2">
              {!isRecording ? (
                <Button
                  type="button"
                  onClick={startRecording}
                  variant="outline"
                  className="flex-1"
                >
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                  </svg>
                  Enregistrer
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={stopRecording}
                  variant="danger"
                  className="flex-1"
                >
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
                  </svg>
                  Arrêter
                </Button>
              )}
              {audioBlob && (
                <Button
                  type="button"
                  onClick={clearAudio}
                  variant="outline"
                  className="px-3"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </Button>
              )}
            </div>
            {audioUrl && (
              <div className="mt-2">
                <audio controls src={audioUrl} className="w-full" />
                <p className="text-xs text-gray-500 mt-1">Nouvel enregistrement</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="flex-1"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              loading={loading}
              className="flex-1"
            >
              {task ? 'Modifier' : 'Créer'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
