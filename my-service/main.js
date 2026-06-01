const db = require('./db')

const express = require('express')
const db = require('./db')
const bcr = require('bcryptjs')

const salt = bcr.genSaltSync(10)
const hash = bcr.hashSync(password, salt)
const valid = bcr.compareSync(plainPassword, hashedPassword)
const jwt = require('jsonwebtoken')
const { password, ...userWithoutPassword } = user
const token = jwt.sign({ ...userWithoutPassword }, SECRET, { expiresIn: '24h' })
const app = express()
const SECRET = process.env.SECRET || 'my-secret-key'

app.use(express.json()) // разбираем JSON из тела запроса

// --- Роуты ---
// app.get('/api/hello', (req, res) => {
//     return res.status(200).json({ message: 'Hello, World!' })
// })

const auth = (req, res, next) => {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ error: 'No token given' })

    const token = authHeader.split(' ')[1] // "Bearer TOKEN" → "TOKEN"
    if (!token) return res.status(401).json({ error: 'Invalid token format' })

    try {
        const decoded = jwt.verify(token, SECRET)
        req.user = decoded // данные из токена теперь доступны в роуте как req.user
        next()
    } catch (error) {
        console.error(error)
        return res.status(500).json({ error: 'Token error occured' })
    }
}

function checkRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Пользователь не авторизован' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Доступ запрещен: недостаточно прав' });
    }

    next();
  };
};

app.get('/users', auth, checkRole('admin'), (req, res) => {
...
}

// app.get('/api/items/:id', (req, res) => {
//     const { id } = req.params
//     // id — всегда строка, но SQLite сам приведёт тип при сравнении
//     const item = db.prepare('SELECT * FROM items WHERE id = ?').get(id)
//     return res.status(200).json(item)
// })

// app.post('/api/items', (req, res) => {
//     const { title, description } = req.body
//     return res.status(200).json({ title, description })
// })

app.post("/auth/signup", (req, res) => {
    const { name, email, password } = req.body;
    try {
        if (!name || !email || !password) return res.status(400).json({ message: "Name, email, and password are required" });

        const syncSalt = bcr.genSaltSync(10);
        const hashPassword = bcr.hashSync(password, syncSalt);
        const query = db.prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)").run(name, email, hashPassword);
        const newUser = db.prepare("SELECT * FROM users WHERE id = ?").get(query.lastInsertRowid);


        const { password: _, ...safeUser } = newUser;
        res.status(201).json(safeUser);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

app.post("/auth/signin", (req, res) => {
    const { email, password } = req.body;
    try {
        if (!email || !password) return res.status(400).json({ message: "Email and password are required" });
        // return res.status(400).json({ message: "Sign in successful" });

        const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
        if (!user) return res.status(401).json({ message: "Invalid credentials" });

        const hashPassword = bcr.compareSync(password, user.password);
        if (!hashPassword) return res.status(401).json({ message: "Invalid credentials" });

        const { password: _, ...safeUser } = user;
        const token = jwt.sign(safeUser, SECRET, { expiresIn: "24h" });
        return res.status(200).json({ success: true, token, error: null });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});


// .get() — получить одну запись (или undefined если не найдено)
// const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id)

// // .all() — получить все записи (массив)
// const users = db.prepare('SELECT * FROM users').all()

// // .run() — INSERT, UPDATE, DELETE (возвращает метаданные)
// const info = db.prepare('INSERT INTO users (name) VALUES (?)').run('Alice')
// console.log(info.lastInsertRowid) // ID созданной записи
// console.log(info.changes)         // количество затронутых строк

// // .exec() — выполнить несколько SQL-запросов без параметров
// db.exec('CREATE TABLE IF NOT EXISTS ...')

app.post('/users', auth, checkRole('admin'), (req, res) => {
})

app.get('/users', auth, checkRole('admin'), (req, res) => {
 
})

app.delete('/users', auth, checkRole('admin'), (req, res) => {
    
})


app.get("/books", (req, res) => {
    const books = db.prepare("SELECT * FROM Book").all();
    res.status(200).json(books);
});

app.post("/books", auth, (req, res) => {
    console.log(req.user.id);
    const creater = req.user.id;
    try {
        const {
            title, author, year, genre, description 
        } = req.body;

        if ((!title || !title.trim()) && (!author || !author.trim())) return res.status(401).json({ message: "Нет поля title или author" });
        const book = db
            .prepare("INSERT INTO Book (title, author, year, genre, description, createdBy) VALUES (?, ?, ?, ?, ?, creater)")
            .run(req.body);
        res.status(201).json(book);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

app.post("/rewiew", auth, (req, res) => {
    const creater = req.user.id;
    try{
        const {rating, comment}= req.body;
        const rew = db.prepare("INSERT INTO Review (rating, comment, createdBy) VALUES (??, ??, creater)").run(req.body);
        res.status(201).json(rew);
    }catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
  
});

app.delete("/rewiew/:id", auth, (req, res) => {
    const { id } = req.params;
    try {
        const query = db.prepare("DELETE FROM Review WHERE id = ?").run(id);
        if (query.changes === 0) {
            return res.status(404).json({ message: "Rewiew not found" });
        }
        res.status(200).json({ message: "Rewiew deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});



app.listen(3000, () => {
    console.log('Server is running on port 3000')
})