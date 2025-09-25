import React, { useState, useEffect } from 'react';
import { taskService, userService, historyService, notificationService } from '../services/api';
import TaskForm from './TaskForm';
import TaskCard from './TaskCard';
import NotificationDropdown from './NotificationDropdown';
import { Button, Pagination } from './ui';

const TaskList = ({ onLogout, user }) => {
   const [tasks, setTasks] = useState([]);
   const [users, setUsers] = useState([]);
   const [loading, setLoading] = useState(true);
   const [showForm, setShowForm] = useState(false);
   const [editingTask, setEditingTask] = useState(null);
   const [filter, setFilter] = useState('ALL');
   const [activeTab, setActiveTab] = useState('tasks');
   const [searchQuery, setSearchQuery] = useState('');
   const [assignees, setAssignees] = useState({});
   const [expandedTask, setExpandedTask] = useState(null);
   const [error, setError] = useState(null);
   const [history, setHistory] = useState([]);
   const [currentPage, setCurrentPage] = useState(1);
   const [totalPages, setTotalPages] = useState(1);
   const [itemsPerPage, setItemsPerPage] = useState(3);
   const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'list'
   const [creatingTask, setCreatingTask] = useState(false);
   const [updatingTask, setUpdatingTask] = useState(false);
   const [deletingTask, setDeletingTask] = useState(false);
   const [changingStatus, setChangingStatus] = useState(false);
   const [userPermissions, setUserPermissions] = useState(new Set());
   const [ownerPermissions, setOwnerPermissions] = useState(new Set());
   const [stats, setStats] = useState({ total: 0, aFaire: 0, enCours: 0, terminees: 0 });
   const [notifications, setNotifications] = useState([]);
   const [loadingNotifications, setLoadingNotifications] = useState(false);

  useEffect(() => {
     loadTasks();
     loadUsers();
     loadStats();
     loadHistory();
   }, []);

  // Update permissions when tasks change
  useEffect(() => {
    const permissions = new Set();
    const ownerPermissionsSet = new Set();
    tasks.forEach(task => {
      if (task.userId === user?.id) {
        permissions.add(task.id);
        ownerPermissionsSet.add(task.id);
      } else {
        // delegated task
        permissions.add(task.id);
      }
    });
    setUserPermissions(permissions);
    setOwnerPermissions(ownerPermissionsSet);
  }, [tasks, user?.id]);

  // Auto-switch to list mode when more than 4 items per page
  useEffect(() => {
    if (itemsPerPage > 4) {
      setViewMode('list');
    } else {
      setViewMode('cards');
    }
    setCurrentPage(1); // Reset to first page when changing items per page
  }, [itemsPerPage]);

  // Load notifications when notifications tab is selected
  useEffect(() => {
    if (activeTab === 'notifications' && user) {
      loadNotifications();
    }
  }, [activeTab, user]);

  const loadTasks = async () => {
    try {
      console.log('Loading all tasks...');
      const data = await taskService.getAllTasks(1, 1000); // Load all tasks for frontend pagination
      console.log('All tasks loaded:', data.tasks);
      setTasks(data.tasks);
      setTotalPages(Math.ceil(data.tasks.length / itemsPerPage));
      setCurrentPage(1);
    } catch (error) {
      console.error('Erreur lors du chargement des tâches:', error);
    }
    setLoading(false);
  };

  const loadUsers = async () => {
    try {
      const data = await userService.getAllUsers();
      setUsers(data);
    } catch (error) {
      console.error('Erreur lors du chargement des utilisateurs:', error);
    }
  };

  const loadAssignees = async (taskId) => {
    try {
      const data = await taskService.getAssignees(taskId);
      setAssignees(prev => ({ ...prev, [taskId]: data }));
    } catch (error) {
      console.error('Erreur lors du chargement des assignees:', error);
    }
  };


  const loadHistory = async () => {
    try {
      const data = await historyService.getAllHistory();
      setHistory(data);
    } catch (error) {
      console.error('Erreur lors du chargement de l\'historique:', error);
    }
  };

  const loadStats = async () => {
    try {
      const data = await taskService.getStats();
      setStats(data);
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
    }
  };

  const loadNotifications = async () => {
    setLoadingNotifications(true);
    try {
      const data = await notificationService.getAll();
      setNotifications(data);
    } catch (error) {
      console.error('Erreur lors du chargement des notifications:', error);
    }
    setLoadingNotifications(false);
  };

  const markNotificationAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev =>
        prev.map(notif =>
          notif.id === id ? { ...notif, isRead: true } : notif
        )
      );
    } catch (error) {
      console.error('Erreur lors du marquage comme lu:', error);
    }
  };

  const handleCreateTask = async (taskData) => {
    setCreatingTask(true);
    try {
      await taskService.createTask(taskData);
      loadTasks();
      loadStats();
      loadHistory();
      setShowForm(false);
    } catch (error) {
      console.error('Erreur lors de la création:', error);
    } finally {
      setCreatingTask(false);
    }
  };

  const handleUpdateTask = async (taskData) => {
    setUpdatingTask(true);
    try {
      await taskService.updateTask(editingTask.id, taskData);
      loadTasks();
      loadStats();
      loadHistory();
      setEditingTask(null);
      setError(null); // Clear any previous error
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
      if (error.response?.status === 403) {
        setError(error.response.data.error || "Vous n'avez pas les droits pour modifier cette tâche");
      } else {
        setError("Une erreur inattendue s'est produite");
      }
      setEditingTask(null); // Close the form to show the error
    } finally {
      setUpdatingTask(false);
    }
  };

  const handleDeleteTask = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
      setDeletingTask(true);
      try {
        await taskService.deleteTask(id);
        loadTasks();
        loadStats();
        loadHistory();
        setError(null); // Clear any previous error
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        if (error.response?.status === 403) {
          setError(error.response.data.error || "Vous n'avez pas les droits pour supprimer cette tâche");
        } else {
          setError("Une erreur inattendue s'est produite");
        }
      } finally {
        setDeletingTask(false);
      }
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    setChangingStatus(true);
    try {
      await taskService.updateTask(taskId, { status: newStatus });
      loadTasks();
      loadStats();
      setError(null); // Clear any previous error
    } catch (error) {
      console.error('Erreur lors du changement de statut:', error);
      if (error.response?.status === 403) {
        setError(error.response.data.error || "Vous n'avez pas les droits pour modifier cette tâche");
      } else {
        setError("Une erreur inattendue s'est produite");
      }
    } finally {
      setChangingStatus(false);
    }
  };

  const handleDelegate = async (taskId, userId) => {
    try {
      await taskService.delegateTask(taskId, userId);
      loadAssignees(taskId);
      loadHistory();
      setError(null); // Clear any previous error
    } catch (error) {
      console.error('Erreur lors de la délégation:', error);
      if (error.response?.status === 403) {
        setError(error.response.data.error || "Vous n'avez pas les droits pour déléguer cette tâche");
      } else {
        setError("Une erreur inattendue s'est produite lors de la délégation");
      }
    }
  };

  const handleRemoveAssignee = async (taskId, userId) => {
    try {
      await taskService.removeAssignee(taskId, userId);
      loadAssignees(taskId);
      loadHistory();
      setError(null); // Clear any previous error
    } catch (error) {
      console.error('Erreur lors du retrait:', error);
      if (error.response?.status === 403) {
        setError(error.response.data.error || "Vous n'avez pas les droits pour retirer cet assignee");
      } else {
        setError("Une erreur inattendue s'est produite lors du retrait");
      }
    }
  };

  // Tasks loaded are user tasks + delegated tasks
  const ownedTasks = tasks.filter(task => task.userId === user?.id);
  const delegatedTaskIds = new Set(); // No longer loading separate delegated tasks
  const userTasks = tasks; // Already filtered by backend

  const filteredTasks = userTasks.filter(task => {
    const matchesFilter = filter === 'ALL' || task.status === filter;
    const matchesSearch = task.libelle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          task.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Frontend pagination
  const paginatedTasks = filteredTasks.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Update total pages when filters change
  React.useEffect(() => {
    setTotalPages(Math.ceil(filteredTasks.length / itemsPerPage));
    setCurrentPage(1); // Reset to first page when filters change
  }, [filteredTasks.length, itemsPerPage]);


  const getStatusColor = (status) => {
    switch (status) {
      case 'A_FAIRE': return 'border-red-500 shadow-red-100';
      case 'EN_COURS': return 'border-amber-500 shadow-amber-100';
      case 'TERMINEE': return 'border-emerald-500 shadow-emerald-100';
      default: return 'border-slate-400 shadow-slate-100';
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case 'A_FAIRE': return 'bg-red-100 text-red-700 border border-red-200';
      case 'EN_COURS': return 'bg-amber-100 text-amber-700 border border-amber-200';
      case 'TERMINEE': return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
      default: return 'bg-slate-100 text-slate-700 border border-slate-200';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'A_FAIRE': return 'À faire';
      case 'EN_COURS': return 'En cours';
      case 'TERMINEE': return 'Terminé';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">TaskManager</h1>
              <p className="text-sm text-gray-500">Bienvenue, {user?.name || user?.fullname || 'Utilisateur'}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              onClick={() => setShowForm(true)}
              disabled={creatingTask || updatingTask || deletingTask}
              loading={creatingTask}
              className="flex items-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>{creatingTask ? 'Création...' : 'Nouvelle tâche'}</span>
            </Button>
            <NotificationDropdown user={user} />
            <button
              onClick={onLogout}
              className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-100"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </div>

      {/* Error Notification */}
      {error && (
        <div className="mx-6 mt-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <p className="text-red-800 font-medium">{error}</p>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-red-500 hover:text-red-700 p-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      <div className="flex h-full">
        {/* Sidebar */}
        <div className="w-80 bg-white border-r border-gray-200 h-full p-6 overflow-y-auto">
          
          {/* Vue d'ensemble */}
          <div className="mb-8">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Vue d'ensemble</h3>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">{stats.aFaire}</div>
                <div className="text-sm text-gray-600">À faire</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">{stats.enCours}</div>
                <div className="text-sm text-gray-600">En cours</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">{stats.terminees}</div>
                <div className="text-sm text-gray-600">Terminées</div>
                <div className="text-xs text-gray-500">cette semaine</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                <div className="text-sm text-gray-600">Total</div>
                <div className="text-xs text-gray-500">toutes tâches</div>
              </div>
            </div>
          </div>

          {/* Filtres */}
          <div>
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Filtres</h3>
            
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Statut</h4>
                <div className="space-y-2">
                  <button
                    onClick={() => setFilter('ALL')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                      filter === 'ALL' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Tous
                  </button>
                  <button
                    onClick={() => setFilter('A_FAIRE')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                      filter === 'A_FAIRE' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    À faire
                  </button>
                  <button
                    onClick={() => setFilter('EN_COURS')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                      filter === 'EN_COURS' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    En cours
                  </button>
                  <button
                    onClick={() => setFilter('TERMINEE')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                      filter === 'TERMINEE' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Terminé
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Main Content */}
        <div className="flex-1 pb-40 p-6 overflow-y-auto min-h-0">
          {/* Tabs */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex space-x-6">
              <button
                onClick={() => setActiveTab('tasks')}
                className={`pb-2 text-sm font-medium border-b-2 ${
                  activeTab === 'tasks'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Mes Tâches
              </button>
              <button
                onClick={() => setActiveTab('delegation')}
                className={`pb-2 text-sm font-medium border-b-2 ${
                  activeTab === 'delegation'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Délégation
              </button>
              <button
                onClick={() => setActiveTab('notifications')}
                className={`pb-2 text-sm font-medium border-b-2 ${
                  activeTab === 'notifications'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Notifications
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`pb-2 text-sm font-medium border-b-2 ${
                  activeTab === 'history'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Historique
              </button>
            </div>
            
            {/* Controls */}
            <div className="flex items-center space-x-4">
              {/* Items per page selector */}
              <div className="flex items-center space-x-2">
                <label className="text-sm text-gray-600">Par page:</label>
                <select
                  value={itemsPerPage}
                  onChange={(e) => setItemsPerPage(Number(e.target.value))}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value={3}>3</option>
                  <option value={6}>6</option>
                  <option value={9}>9</option>
                  <option value={12}>12</option>
                </select>
              </div>

              {/* Search */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rechercher..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Tasks Content */}
          {activeTab === 'tasks' && (
            <div>
              {/* Pagination en haut */}
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                className="mb-2"
              />

              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-gray-900">Mes tâches actives</h2>
                <p className="text-sm text-gray-500">{filteredTasks.length} tâches trouvées</p>
              </div>

              {viewMode === 'cards' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {paginatedTasks.map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      user={user}
                      userPermissions={userPermissions}
                      delegatedTaskIds={delegatedTaskIds}
                      onEdit={setEditingTask}
                      onDelete={handleDeleteTask}
                      onStatusChange={handleStatusChange}
                      creatingTask={creatingTask}
                      updatingTask={updatingTask}
                      deletingTask={deletingTask}
                      changingStatus={changingStatus}
                    />
                  ))}

                  {filteredTasks.length === 0 && (
                    <div className="col-span-full text-center py-16">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <h3 className="text-xl font-medium text-gray-900 mb-3">Aucune tâche trouvée</h3>
                      <p className="text-gray-500 text-lg">Commencez par créer votre première tâche</p>
                    </div>
                  )}
                </div>
              ) : (
                // Mode liste
                <div className="space-y-3">
                  {paginatedTasks.map(task => (
                    <div
                      key={task.id}
                      className={`group bg-white rounded-lg border-l-4 ${getStatusColor(task.status)} p-4 shadow-sm hover:shadow-md transition-shadow relative`}
                    >
                      {task.photo && (
                        <div className="absolute top-4 right-4">
                          <img
                            src={`http://localhost:3010${task.photo}`}
                            alt="Image de la tâche"
                            className="w-12 h-12 object-cover rounded-full border-2 border-white shadow-md bg-gray-100"
                            style={{ objectFit: 'cover', objectPosition: 'center' }}
                          />
                        </div>
                      )}

                      <div className="flex items-start justify-between pr-12">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                             <h3 className="font-medium text-gray-900">{task.libelle}</h3>
                             {task.permission && task.permission.length > 0 && task.userId !== user?.id && (
                               <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium border border-blue-200">
                                 Déléguée
                               </span>
                             )}
                           </div>

                        <p className="text-gray-600 text-sm mb-3">{task.description}</p>

                          {task.permission && task.permission.length > 0 && (
                            <div className="flex items-center space-x-2 mb-3">
                              <span className="text-sm text-gray-500">Assignés:</span>
                              <span className="text-sm text-gray-700">
                                {task.permission.map(p => p.user.fullname).join(', ')}
                              </span>
                            </div>
                          )}

                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 text-sm text-gray-500">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                              <span>{task.user?.fullname || 'Utilisateur'}</span>
                            </div>

                            <div className="flex items-center space-x-2">
                              {(userPermissions.has(task.id) || delegatedTaskIds.has(task.id)) ? (
                                <select
                                  value={task.status}
                                  onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                  disabled={changingStatus}
                                  className={`px-2 py-1 rounded text-xs font-medium border-0 disabled:opacity-50 disabled:cursor-not-allowed ${getStatusBg(task.status)}`}
                                  title={userPermissions.has(task.id) ? "Vous pouvez modifier cette tâche" : "Tâche déléguée - vous pouvez changer le statut"}
                                >
                                  <option value="A_FAIRE">À faire</option>
                                  <option value="EN_COURS">En cours</option>
                                  <option value="TERMINEE">Terminé</option>
                                </select>
                              ) : (
                                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusBg(task.status)}`}>
                                  {getStatusText(task.status)}
                                </span>
                              )}

                              {/* Actions buttons */}
                              {userPermissions.has(task.id) && (
                                <button
                                  onClick={() => setEditingTask(task)}
                                  disabled={updatingTask || deletingTask}
                                  className="text-gray-400 hover:text-blue-600 p-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                  title="Modifier la tâche"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                  </svg>
                                </button>
                              )}
                              {userPermissions.has(task.id) && (
                                <button
                                  onClick={() => handleDeleteTask(task.id)}
                                  disabled={updatingTask || deletingTask}
                                  className="text-gray-400 hover:text-red-600 p-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                                  title="Supprimer la tâche"
                                >
                                  {deletingTask ? (
                                    <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                                  ) : (
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {filteredTasks.length === 0 && (
                    <div className="text-center py-12">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune tâche trouvée</h3>
                      <p className="text-gray-500">Commencez par créer votre première tâche</p>
                    </div>
                  )}
                </div>
              )}

            </div>
          )}

          {/* Notifications tab */}
          {activeTab === 'notifications' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-gray-900">Notifications</h2>
                <p className="text-sm text-gray-500">{notifications.length} notification(s)</p>
              </div>

              <div className="space-y-3">
                {loadingNotifications ? (
                  <div className="text-center py-12">
                    <div className="w-8 h-8 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Chargement des notifications...</p>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM15 7v5h5l-5-5zM4 12h8m-8 4h6" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune notification</h3>
                    <p className="text-gray-500">Vous serez notifié des mises à jour importantes</p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`bg-white rounded-lg border p-4 shadow-sm ${
                        !notification.isRead ? 'border-l-4 border-l-blue-500 bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <p className="text-sm text-gray-900">{notification.message}</p>
                            {!notification.isRead && (
                              <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                                Nouveau
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500">
                            {new Date(notification.date).toLocaleString('fr-FR')}
                          </p>
                        </div>
                        {!notification.isRead && (
                          <button
                            onClick={() => markNotificationAsRead(notification.id)}
                            className="ml-2 text-blue-600 hover:text-blue-800 text-sm underline"
                          >
                            Marquer comme lu
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Delegation tab */}
          {activeTab === 'delegation' && (
            <div>
              <div className="mb-8">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Tâches créées</h2>
                <p className="text-sm text-gray-500 mb-4">Cliquez sur une tâche pour gérer les délégations</p>

                <div className="space-y-3 max-h-[32rem] overflow-y-auto">
                  {tasks.filter(task => task.userId === user?.id).map(task => (
                    <div
                      key={task.id}
                      className="bg-white rounded-lg border p-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-medium text-gray-900">{task.libelle}</h3>
                            <button
                              onClick={() => {
                                setExpandedTask(expandedTask === task.id ? null : task.id);
                                if (!assignees[task.id]) {
                                  loadAssignees(task.id);
                                }
                              }}
                              className="text-blue-600 hover:text-blue-800 text-sm"
                            >
                              {expandedTask === task.id ? 'Masquer' : 'Gérer délégations'}
                            </button>
                          </div>

                          {task.photo && (
                            <div className="absolute top-2 right-2">
                              <img
                                src={`http://localhost:3010${task.photo}`}
                                alt="Image de la tâche"
                                className="w-10 h-10 object-cover rounded border-2 border-white shadow-md"
                              />
                            </div>
                          )}

                          <p className="text-gray-600 text-sm">{task.description}</p>
                          <div className="flex items-center space-x-2 mt-2">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusBg(task.status)}`}>
                              {getStatusText(task.status)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {expandedTask === task.id && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Utilisateurs délégués:</h4>
                          <div className="space-y-2 mb-4">
                            {assignees[task.id]?.length > 0 ? (
                              assignees[task.id].map(assignee => (
                                <div key={assignee.userId} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                                  <span className="text-sm text-gray-700">{assignee.user.fullname}</span>
                                  <button
                                    onClick={() => handleRemoveAssignee(task.id, assignee.userId)}
                                    className="text-red-600 hover:text-red-800 text-sm"
                                  >
                                    Retirer
                                  </button>
                                </div>
                              ))
                            ) : (
                              <p className="text-sm text-gray-500">Aucun utilisateur délégué</p>
                            )}
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Ajouter un utilisateur:</label>
                            <select
                              onChange={(e) => {
                                if (e.target.value) {
                                  handleDelegate(task.id, e.target.value);
                                  e.target.value = '';
                                }
                              }}
                              defaultValue=""
                              className="px-3 py-2 border border-gray-200 rounded-lg text-sm w-full"
                            >
                              <option value="">Sélectionner un utilisateur...</option>
                              {users.filter(u => u.id !== user?.id && !assignees[task.id]?.some(a => a.userId === u.id)).map(u => (
                                <option key={u.id} value={u.id}>
                                  {u.fullname}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}

                  {tasks.filter(task => task.userId === user?.id).length === 0 && (
                    <div className="text-center py-12">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune tâche créée</h3>
                      <p className="text-gray-500">Créez d'abord des tâches pour pouvoir les déléguer</p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

          {activeTab === 'history' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-gray-900">Historique des actions</h2>
                <p className="text-sm text-gray-500">{history.length} actions trouvées</p>
              </div>

              <div className="space-y-3">
                {history.map(item => (
                  <div
                    key={item.id}
                    className="bg-white rounded-lg border p-4 shadow-sm"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-medium text-gray-900">{item.tache?.libelle || 'Tâche supprimée'}</h3>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            item.action === 'creation' ? 'bg-green-100 text-green-700' :
                            item.action === 'modification' ? 'bg-blue-100 text-blue-700' :
                            item.action === 'supprimer' ? 'bg-red-100 text-red-700' :
                            item.action === 'delegation' ? 'bg-purple-100 text-purple-700' :
                            item.action === 'suppression_delegation' ? 'bg-orange-100 text-orange-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {item.action === 'creation' ? 'Création' :
                             item.action === 'modification' ? 'Modification' :
                             item.action === 'supprimer' ? 'Suppression' :
                             item.action === 'delegation' ? 'Délégation' :
                             item.action === 'suppression_delegation' ? 'Retrait délégation' :
                             item.action}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mb-2">
                          {item.tache?.description || 'Description non disponible'}
                        </p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <span>{item.user?.fullname || 'Utilisateur inconnu'}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>{new Date(item.date).toLocaleString('fr-FR')}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {history.length === 0 && (
                  <div className="text-center py-12">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun historique</h3>
                    <p className="text-gray-500">Les actions sur les tâches apparaîtront ici</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {(showForm || editingTask) && (
        <TaskForm
          task={editingTask}
          users={users}
          user={user}
          isOwner={editingTask ? ownerPermissions.has(editingTask.id) : true}
          onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
          onClose={() => {
            setShowForm(false);
            setEditingTask(null);
          }}
        />
      )}
    </div>
  );
};

export default TaskList;
