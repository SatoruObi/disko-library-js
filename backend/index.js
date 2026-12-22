import express from 'express';
import session from 'express-session';
import cookieParser from 'cookie-parser';
import mysql from 'mysql2/promise';
import MySQLStoreFactory from 'express-mysql-session';
import bcryptjs from 'bcryptjs';
import { readFileSync } from 'fs';

const app = express();
const port = 6767;

const pool = mysql.createPool({
  host: 'localhost',
  user: 'Administrator',
  password: 'Tanoshiminishiteimasu_2025',
  database: 'diski',
  waitForConnections: true,
  connectionLimit: 10,
});

const MySQLStore = MySQLStoreFactory(session);
const sessionStore = new MySQLStore(
  {
    checkExpirationInterval: 15 * 60 * 1000,
    expiration: 3 * 24 * 60 * 60 * 1000,
    createDatabaseTable: true,
  },
  pool
);

app.use(express.json());
app.use(cookieParser());

// app.set('trust proxy', 1);
app.use(
  session({
    secret: 'IloveJujutsuKaisen_304kslfj_TRVP',
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 3,
    },
  })
);

app.get('/', (req, res) => {
  res.send('Доброго вечерочка');
  console.log('Доброго вечерочка');
});

app.get('/api', (req, res) => {
  //   res.send('И что ты здесь делаешь');
  console.log('opa');
  res.status(404).send('DDD');
});

app.get('/api/auth', async (req, res) => {
  const [rows] = await pool.query(
    'select data from sessions where session_id = ?',
    [req.sessionID]
  );

  if (rows.length === 0)
    res.status(401).json({ error: 'не авторизован' });
  else {
    const data = JSON.parse(rows[0].data);
    req.session.regenerate((err) => {
      if (err) console.error(err);
      req.session.userId = data.userId;
      req.session.access = data.access;
      res.status(200).json({ ok: true });
    });
  }

  console.log('opa');
});

app.post('/api/login', async (req, res) => {
  const { login, password } = req.body;

  var [rows] = await pool.query(
    'Select user_id,password, ui_config_file FROM users join user_group_info using (ui_id) where name = ?',
    [login]
  );

  if (rows.length === 0) {
    res.status(401).json('Неверный логи или пароль');
    return;
  }
  const ok = await bcryptjs.compare(
    password,
    rows[0].password
  );

  if (!ok) {
    res.status(401).json('Неверный логи или пароль');
    return;
  }

  const config = JSON.parse(
    readFileSync(
      `./auth/${rows[0].ui_config_file}`,
      'utf-8'
    )
  );

  req.session.regenerate((err) => {
    if (err) console.error(err);
    req.session.userId = rows[0].user_id;
    req.session.access = config.access;

    res.json({ ok: true });
  });
});

app.listen(port, () => {
  console.log(`Сервер запущен на http://localhost:${port}`);
});
