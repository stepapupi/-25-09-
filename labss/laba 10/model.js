// Общая точка входа для тестов Node.js.
module.exports = {
  ...require('./models/users'),
  ...require('./models/companies'),
  ...require('./models/jobs'),
  ...require('./models/support'),
  ...require('./models/chats'),
};
