import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:5000/api/todos';

function App() {
  const [todos, setTodos] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [loading, setLoading] = useState(false);

  async function fetchTodos() {
    setLoading(true);
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setTodos(data);
    } catch (error) {
      console.error('Erro ao buscar tarefas:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTodos();
  }, []);

  async function handleAddTodo(e) {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title: newTitle })
      });

      const created = await res.json();
      if (res.ok) {
        setTodos((prev) => [created, ...prev]);
        setNewTitle('');
      } else {
        alert(created.error || 'Erro ao criar tarefa');
      }
    } catch (error) {
      console.error('Erro ao criar tarefa:', error);
    }
  }

  async function toggleCompleted(todo) {
    try {
      const res = await fetch(`${API_URL}/${todo._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: todo.title,
          completed: !todo.completed
        })
      });

      const updated = await res.json();

      if (res.ok) {
        setTodos((prev) =>
          prev.map((t) => (t._id === updated._id ? updated : t))
        );
      } else {
        alert(updated.error || 'Erro ao atualizar tarefa');
      }
    } catch (error) {
      console.error('Erro ao atualizar tarefa:', error);
    }
  }

  async function deleteTodo(id) {
    if (!confirm('Tem certeza que deseja remover esta tarefa?')) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();

      if (res.ok) {
        setTodos((prev) => prev.filter((t) => t._id !== id));
      } else {
        alert(data.error || 'Erro ao remover tarefa');
      }
    } catch (error) {
      console.error('Erro ao remover tarefa:', error);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-xl bg-slate-800/70 rounded-2xl shadow-xl p-6 border border-slate-700">
        <h1 className="text-2xl font-bold mb-4 text-center">
          Todo List
        </h1>
        <p className="text-slate-300 text-sm mb-6 text-center">
          Linguagens utilizadas: React, Node e MongoDB
        </p>

        <form
          onSubmit={handleAddTodo}
          className="flex flex-col sm:flex-row gap-2 mb-6"
        >
          <input
            type="text"
            placeholder="Digite uma nova tarefa..."
            className="flex-1 px-3 py-2 rounded-lg border border-slate-600 bg-slate-900 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-semibold transition-colors"
          >
            Adicionar
          </button>
        </form>

        {loading ? (
          <p className="text-center text-slate-300">Carregando...</p>
        ) : todos.length === 0 ? (
          <p className="text-center text-slate-400">
            Nenhuma tarefa cadastrada ainda
          </p>
        ) : (
          <ul className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {todos.map((todo) => (
              <li
                key={todo._id}
                className="flex items-center justify-between bg-slate-900/70 border border-slate-700 rounded-lg px-3 py-2"
              >
                <button
                  onClick={() => toggleCompleted(todo)}
                  className="flex items-center gap-2 text-left flex-1"
                >
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full border ${
                      todo.completed
                        ? 'bg-emerald-500 border-emerald-500'
                        : 'border-slate-500'
                    }`}
                  >
                    {todo.completed && '✓'}
                  </span>
                  <span
                    className={`text-sm ${
                      todo.completed
                        ? 'line-through text-slate-500'
                        : 'text-slate-100'
                    }`}
                  >
                    {todo.title}
                  </span>
                </button>
                <button
                  onClick={() => deleteTodo(todo._id)}
                  className="ml-3 text-xs text-red-400 hover:text-red-300"
                >
                  Remover
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
