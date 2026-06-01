const Database = require('better-sqlite3')

const db = new Database('database.db') // создаёт файл автоматически

// Создаём таблицы при первом запуске
db.exec(`
    CREATE TABLE IF NOT EXISTS User (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        createdAt DATE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS Book (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        year INTEGER,
        genre TEXT,
        description TEXT,
        createdBy INTEGER,
        createdAt DATE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS Review (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bookId INTEGER,
        userId INTEGER,
        rating INTEGER CHECK (rating > 0 AND rating <6),
        comment TEXT,
        createdBy DATE,
        createdAt DATE DEFAULT CURRENT_TIMESTAMP
        FOREIGN KEY (bookId) REFERENCES Book(id),
        FOREIGN KEY (userId) REFERENCES User(id)
    );
`)

module.exports = db


