'use client';

import { useState, useEffect, useRef } from 'react';

interface Task {
  id: number;
  text: string;
  completed: boolean;
}

interface DeletedTaskState {
  task: Task;
  index: number;
}

export default function TodoApp() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inputValue, setInputValue] = useState<string>('');
  const [deletedTask, setDeletedTask] = useState<DeletedTaskState | null>(null);
  const [showUndo, setShowUndo] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const addTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inputValue.trim()) {
      const newTask: Task = {
        id: Date.now(),
        text: inputValue,
        completed: false
      };
      setTasks([...tasks, newTask]);
      setInputValue('');
    }
  };

  const toggleComplete = (id: number) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id: number) => {
    const taskToDelete = tasks.find(task => task.id === id);
    const taskIndex = tasks.findIndex(task => task.id === id);

    if (!taskToDelete) return;

    setDeletedTask({ task: taskToDelete, index: taskIndex });

    setTasks(tasks.filter(task => task.id !== id));

    setShowUndo(true);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      setDeletedTask(null);
      setShowUndo(false);
    }, 5000);
  };

  const undoDelete = () => {
    if (deletedTask) {
      const { task, index } = deletedTask;
      const newTasks = [...tasks];
      newTasks.splice(index, 0, task);
      setTasks(newTasks);

      setDeletedTask(null);
      setShowUndo(false);

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">

        <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center">
          📝 Mi Lista de Tareas
        </h1>

        <form onSubmit={addTask} className="mb-6">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Escribe una nueva tarea..."
              className="flex-1 px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              Agregar
            </button>
          </div>
        </form>

        {/* Task List */}
        <div className="bg-white rounded-lg shadow-md p-4">
          {tasks.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No hay tareas. ¡Agrega una para comenzar!
            </p>
          ) : (
            <ul className="space-y-2">
              {tasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleComplete(task.id)}
                    className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                  />
                  <span
                    className={`flex-1 ${
                      task.completed
                        ? 'line-through text-gray-400'
                        : 'text-gray-800'
                    }`}
                  >
                    {task.text}
                  </span>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="px-3 py-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                  >
                    🗑️
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {showUndo && (
          <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-4 animate-fade-in">
            <span>Tarea eliminada</span>
            <button
              onClick={undoDelete}
              className="px-4 py-1 bg-white text-gray-800 rounded font-medium hover:bg-gray-100 transition-colors"
            >
              Deshacer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
