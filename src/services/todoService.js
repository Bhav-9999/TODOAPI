const TodoService = {
  cleanText: (text) => {
    if (!text) return '';
    return text.trim();
  },

  isValidTodo: (todo) => {
    return todo.title && todo.title.length > 0;
  },

  getCurrentTime: () => {
    return new Date().toISOString();
  }
};

module.exports = TodoService;