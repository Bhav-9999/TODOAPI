const { Todo, User } = require('../models');
const { Op } = require('sequelize');

const TodoController = {
  getAllTodos: async (req, res) => {
    try {
      const todos = await Todo.findAll({
        where: { user_id: req.user.userId },
        order: [['created_at', 'DESC']]
      });
      res.status(200).json({
        success: true,
        count: todos.length,
        data: todos
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching todos",
        error: error.message
      });
    }
  },

  getTodoById: async (req, res) => {
    try {
      const { id } = req.params;
      const todo = await Todo.findOne({
        where: { id, user_id: req.user.userId }
      });
      
      if (!todo) {
        return res.status(404).json({
          success: false,
          message: `Todo with ID ${id} not found`
        });
      }

      res.status(200).json({
        success: true,
        data: todo
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching todo",
        error: error.message
      });
    }
  },

  createTodo: async (req, res) => {
    try { 
      //extacts info 
      const { title, description } = req.body;

      // oops on extracted info i.e condition 
      

      if (!title || title.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "Title is required and cannot be empty"
        });
      }

      // if validation passes 
      const user = await User.findByPk(req.user.userId);


      const firstLetter = user.username.charAt(0).toUpperCase();
      
      const count = await Todo.count({
        where: {
          id: { [Op.like]: `${firstLetter}%` }
        }
      });
      const todoId = `${firstLetter}${(count + 1).toString().padStart(3, '0')}`;
      
      const newTodo = await Todo.create({
        id: todoId,
        title,
        description: description || '',
        completed: false,
        user_id: req.user.userId
      });
      
      res.status(201).json({
        success: true,
        message: "Todo created successfully",
        data: newTodo
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error creating todo",
        error: error.message
      });
    }
  },

  updateTodo: async (req, res) => {
    try {
      const { id } = req.params;
      const { title, description, completed } = req.body;

      if (title === undefined && description === undefined && completed === undefined) {
        return res.status(400).json({
          success: false,
          message: "Please provide at least one field to update (title, description, or completed)"
        });
      }

      const [updatedRowsCount, updatedTodos] = await Todo.update(
        { title, description, completed },
        {
          where: { id, user_id: req.user.userId },
          returning: true
        }
      );

      if (updatedRowsCount === 0) {
        return res.status(404).json({
          success: false,
          message: `Todo with ID ${id} not found`
        });
      }

      res.status(200).json({
        success: true,
        message: "Todo updated successfully",
        data: updatedTodos[0]
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error updating todo",
        error: error.message
      });
    }
  },

  deleteTodo: async (req, res) => {
    try {
      const { id } = req.params;
      const deletedRowsCount = await Todo.destroy({
        where: { id, user_id: req.user.userId }
      });

      if (deletedRowsCount === 0) {
        return res.status(404).json({
          success: false,
          message: `Todo with ID ${id} not found`
        });
      }

      res.status(200).json({
        success: true,
        message: `Todo with ID ${id} deleted successfully`
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error deleting todo",
        error: error.message
      });
    }
  },

  getCompletedTodos: async (req, res) => {
    try {
      const completedTodos = await Todo.findAll({
        where: { 
          completed: true, 
          user_id: req.user.userId 
        },
        order: [['created_at', 'DESC']]
      });
      
      res.status(200).json({
        success: true,
        count: completedTodos.length,
        data: completedTodos
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching completed todos",
        error: error.message
      });
    }
  },

  getIncompleteTodos: async (req, res) => {
    try {
      const incompleteTodos = await Todo.findAll({
        where: { 
          completed: false, 
          user_id: req.user.userId 
        },
        order: [['created_at', 'DESC']]
      });
      
      res.status(200).json({
        success: true,
        count: incompleteTodos.length,
        data: incompleteTodos
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching incomplete todos",
        error: error.message
      });
    }
  }
};

module.exports = TodoController;