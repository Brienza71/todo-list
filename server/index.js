// server/index.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const Todo = require('./models/Todo');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// URL do Mongo
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/todo-list';

// Conexão com o MongoDB
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Conectado ao MongoDB');
  })
  .catch((err) => {
    console.error('Erro ao conectar no MongoDB:', err);
  });

// Rotas básicas
app.get('/', (req, res) => {
  res.json({ message: 'API Todo funcionando 🚀' });
});

//Listar todo
app.get('/api/todos', async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json(todos);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar tarefas.' });
  }
});

//Criar novo
app.post('/api/todos', async (req, res) => {
  try {
    const { title } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'O título é obrigatório.' });
    }

    const todo = await Todo.create({ title });
    res.status(201).json(todo);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar tarefa.' });
  }
});

//Atualizar
app.put('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed } = req.body;

    const updated = await Todo.findByIdAndUpdate(
      id,
      { title, completed },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Tarefa não encontrada.' });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar tarefa.' });
  }
});

//Delete
app.delete('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Todo.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Tarefa não encontrada.' });
    }

    res.json({ message: 'Tarefa removida com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover tarefa.' });
  }
});

// Server Port
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
