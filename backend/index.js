import express from 'express';
import session from 'express-session';
import cookieParser from 'cookie-parser';
import mysql from 'mysql2/promise';
import MySQLStoreFactory from 'express-mysql-session';
import bcryptjs from 'bcryptjs';
import { readFileSync } from 'fs';
import { log } from 'console';
import { get } from 'http';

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

app.get('/api/places', async (req, res) => {
  try {
    let result = new Object();

    const [total_info] = await pool.query(
      'select t_id, count(f_id) as counter from films where t_id < 3 group by t_id '
    );

    result.total = [];

    total_info.forEach((element) => {
      result.total.push({
        t_id: element.t_id,
        counter: element.counter,
      });
    });

    const [grouped_info] = await pool.query(
      'select * from all_house_info where t_id < 3'
    );

    let list = [];
    let p_index = 0;
    let h_index = 0;

    grouped_info.forEach((element) => {
      if (element.p_id != p_index) {
        list.push({
          p_id: element.p_id,
          p_name: element.p_name,
          houses: [
            {
              h_id: element.h_id,
              h_name: element.h_name,
              content_type: [
                {
                  t_id: element.t_id,
                  amount: element.counter,
                },
              ],
            },
          ],
        });

        p_index = element.p_id;
        h_index = element.h_id;
      } else if (h_index != element.h_id) {
        list.at(-1).houses.push({
          h_id: element.h_id,
          h_name: element.h_name,
          content_type: [
            {
              t_id: element.t_id,
              amount: element.counter,
            },
          ],
        });

        h_index = element.h_id;
      } else {
        list.at(-1).houses.at(-1).content_type.push({
          t_id: element.t_id,
          amount: element.counter,
        });
      }
    });

    result.houses = list;

    const [null_info] = await pool.query(
      'select   t_id, counter from content_type left join ( select t_id, count(f_id) as counter from films join film_disk using (f_id) join disks using (d_id) where h_id = 0 group by t_id) ft using (t_id) where  t_id < 3'
    );

    result.cloud = [];
    null_info.forEach((element) => {
      result.cloud.push({
        t_id: element.t_id,
        counter: element.counter,
      });
    });

    res.status(200).json({ body: result });
  } catch {
    res
      .status(500)
      .json({ error: 'Internal server error' });
  }
});

app.get('/api/library', async (req, res) => {
  if (req.headers['x-request-type'] === 'find-house') {
    const name_or_id = req.query.id;

    if (name_or_id === undefined) {
      res
        .status(400)
        .json({ error: 'Не указан id|name в параметрах' });
      return;
    }

    let [result] = await pool.query(
      'select h_name, h_short_name from houses where h_id = ?',
      [name_or_id]
    );

    if (result.length != 0)
      res.status(200).json({
        name: result[0].h_name,
        short: result[0].h_short_name,
      });
    else {
      [result] = await pool.query(
        'select h_id, h_name from houses where h_short_name = ?',
        [name_or_id]
      );

      if (result.length != 0)
        res.status(200).json({
          name: result[0].h_name,
          id: result[0].h_id,
        });
      else
        res
          .status(400)
          .json({ error: 'Такой id или name не найден' });
    }
  } else if (
    req.headers['x-request-type'] === 'total-number'
  ) {
    const page_const = 10;
    if (req.headers['x-house-type'] === 'all') {
      const [[{ total }]] = await pool.query(
        'select count(*) as total from films where t_id < 3'
      );

      res.json({
        total,
        totalPages: Math.ceil(total / page_const),
      });
    } else if (req.headers['x-house-type'] === 'cloud') {
      const [[{ total }]] = await pool.query(
        'select count(*) as total from films join film_disk using (f_id) join disks using (d_id) where h_id = 0'
      );

      res.json({
        total,
        totalPages: Math.ceil(total / page_const),
      });
    } else if (req.headers['x-house-type'] === 'house') {
      const id = req.query.h_id;

      if (id === undefined)
        res.status(400).json({
          error: 'Не указан id в параметрах',
        });
      else {
        const [[{ total }]] = await pool.query(
          'select sum(counter) as total from all_house_info where h_id = ? and t_id < 3',
          [id]
        );

        res.json({
          total,
          totalPages: Math.ceil(total / page_const),
        });
      }
    } else {
      res.status(400).json({
        error:
          'Заголовок x-house-type неверен. Должен быть all|cloud|house',
      });
    }
  } else if (
    req.headers['x-request-type'] === 'library-info'
  ) {
    const film_one_page = 10;
    const page = parseInt(req.query.page, 10);

    if (page === NaN)
      res.status(400).json({
        error: 'Неправильный формат страницы page',
      });
    else {
      if (req.headers['x-house-type'] === 'all') {
        if (page === NaN)
          res.status(400).json({
            error: 'Неправильный формат страницы page',
          });
        else {
          const [limits] = await pool.query(
            'select distinct f_id FROM diski.films_info where t_id < 3 order by f_id limit ? offset ?',
            [film_one_page, film_one_page * (page - 1)]
          );

          if (limits.length === 0)
            res.status(200).json({ result: [] });
          else {
            const [rows] = await pool.query(
              'select * FROM diski.films_info where t_id < 3 and f_id >= ? and f_id <= ? order by f_id',
              [limits[0].f_id, limits.at(-1).f_id]
            );

            let result = [];
            let prev_f = -1,
              prev_h;

            rows.forEach((element) => {
              if (element.f_id != prev_f) {
                let temp = {
                  id: element.f_id,
                  name: element.f_name,
                  year: element.f_year,
                  house: [
                    {
                      id: element.h_id,
                      name: element.h_name,
                    },
                  ],
                  type_id: element.t_id,
                  type_name: element.t_name,
                  country: [element.c_name],
                };

                result.push(temp);
                prev_f = element.f_id;
                prev_h = element.h_id;
              } else {
                if (element.h_id == prev_h)
                  result
                    .at(-1)
                    .country.push(element.c_name);
                else
                  result.at(-1).house.push({
                    id: element.h_id,
                    name: element.h_name,
                  });
              }
            });

            res.status(200).json({ result });
          }
        }
      } else if (req.headers['x-house-type'] === 'cloud') {
        const [limits] = await pool.query(
          'select distinct f_id FROM diski.films_info where t_id < 3 and h_id = 0   order by f_id limit ? offset ?',
          [film_one_page, film_one_page * (page - 1)]
        );

        if (limits.length === 0)
          res.status(200).json({ result: [] });
        else {
          const [rows] = await pool.query(
            'select * FROM diski.films_info where t_id < 3 and f_id >= ? and f_id <= ? and h_id = 0 order by f_id',
            [limits[0].f_id, limits.at(-1).f_id]
          );

          let result = [];
          let prev_f = -1,
            prev_h;

          rows.forEach((element) => {
            if (element.f_id != prev_f) {
              let temp = {
                id: element.f_id,
                name: element.f_name,
                year: element.f_year,
                house: [],
                type_id: element.t_id,
                type_name: element.t_name,
                country: [element.c_name],
              };

              result.push(temp);
              prev_f = element.f_id;
              prev_h = element.h_id;
            } else {
              if (element.h_id == prev_h)
                result.at(-1).country.push(element.c_name);
              else
                result.at(-1).house.push({
                  id: element.h_id,
                  name: element.h_name,
                });
            }
          });

          res.status(200).json({ result });
        }
      } else if (req.headers['x-house-type'] === 'house') {
        const h_id = req.query.h_id;
        if (!h_id) {
          res.status(400).json({
            error: 'В запросе нету параметра h_id',
          });
        }

        const [limits] = await pool.query(
          'select distinct f_id FROM diski.films_info where t_id < 3 and h_id = ? order by f_id limit ? offset ?',
          [h_id, film_one_page, film_one_page * (page - 1)]
        );

        if (limits.length === 0)
          res.status(200).json({ result: [] });
        else {
          const [rows] = await pool.query(
            'select * FROM diski.films_info where t_id < 3 and h_id = ? and f_id >= ? and f_id <= ? order by f_id',
            [h_id, limits[0].f_id, limits.at(-1).f_id]
          );

          let result = [];
          let prev_f = -1,
            prev_h;

          rows.forEach((element) => {
            if (element.f_id != prev_f) {
              let temp = {
                id: element.f_id,
                name: element.f_name,
                year: element.f_year,
                house: [],
                type_id: element.t_id,
                type_name: element.t_name,
                country: [element.c_name],
              };

              result.push(temp);
              prev_f = element.f_id;
              prev_h = element.h_id;
            } else {
              if (element.h_id == prev_h)
                result.at(-1).country.push(element.c_name);
              else
                result.at(-1).house.push({
                  id: element.h_id,
                  name: element.h_name,
                });
            }
          });

          res.status(200).json({ result });
        }
      } else {
      }
    }
  } else {
    res.status(400).json({
      error:
        'Заголовок x-house-type неверен. Должен быть all|cloud|house',
    });
  }
});

app.patch('/api/library', async (req, res) => {
  try {
    const f_id = req.query.id;

    const body = req.body;
    await pool.query(
      'update films set f_name = ? where f_id = ?',
      [body.name, f_id]
    );
    res.send('ok');
  } catch (error) {
    res.status(500).send(error.message);
  }
});

app.get('/api/film', async (req, res) => {
  let result = {};
  {
    const [rows] = await pool.query(
      'select t_id, t_name from content_type where t_id < 3'
    );

    if (rows.length === 0) {
      res.status(500).json({
        error:
          'Ошибка в базе данных. Обратитесь к администратору',
      });
      return;
    }

    result.content = rows;
  }
  {
    const [rows] = await pool.query(
      'SELECT p_id, p_name, h_id, h_name from houses left join places using (p_id)'
    );

    if (rows.length === 0) {
      res.status(500).json({
        error:
          'Ошибка в базе данных. Обратитесь к администратору',
      });
      return;
    }
    result.houses = [];
    rows.forEach((element) => {
      const index = result.houses.findIndex(
        (h) => h.p_id === element.p_id
      );
      if (index == -1)
        result.houses.push({
          p_id: element.p_id,
          p_name: element.p_name,
          houses: [
            { h_id: element.h_id, h_name: element.h_name },
          ],
        });
      else {
        result.houses[index].houses.push({
          h_id: element.h_id,
          h_name: element.h_name,
        });
      }
    });
  }
  {
    const [rows] = await pool.query(
      'SELECT * FROM diski.countries'
    );

    if (rows.length === 0) {
      res.status(500).json({
        error:
          'Ошибка в базе данных. Обратитесь к администратору',
      });
      return;
    }

    result.countries = rows;
  }
  res.status(200).json(result);
});

app.post('/api/film', async (req, res) => {
  try {
    if (req.headers['x-request-type'] === 'check') {
      if (req.body.name === undefined)
        throw 'Пустое название фильма в запросе';

      const f_name = req.body.name
        .replace(/\s+/g, '')
        .toLowerCase();

      const [rows] = await pool.query(
        "select f_id from films where f_name_norm Like CONCAT('%', REPLACE(?, ' ', ''), '%')",
        [f_name]
      );

      if (rows.length === 0)
        res.status(204).json({ message: 'Нет совпадений' });
      else
        res
          .status(200)
          .json({ message: 'Данный фильм уже существует' });
    } else if (req.headers['x-request-type'] === 'add') {
      const body = req.body;
      if (
        body.films === undefined ||
        body.disk === undefined
      )
        throw 'В запросе нет поля disk или films';

      let [result] = await pool.query(
        'insert into disks(d_comment,h_id) Values(?,?)',
        [body.disk.comment, body.disk.house]
      );

      const d_id = result.insertId;

      for (let film of body.films) {
        const f_name = film.name
          .replace(/\s+/g, '')
          .toLowerCase();

        const [rows] = await pool.query(
          'select f_id from films where f_name_norm = ? and f_year = ? and t_id = ? ',
          [f_name, film.year, film.t_id]
        );

        if (rows.length > 1)
          throw `Слишком много совпадений по названию ${disk.name}`;
        else if (rows.length === 1) {
          const f_id = rows[0].f_id;

          [result] = await pool.query(
            'insert into film_disk(d_id, f_id) values(?,?)',
            [d_id, f_id]
          );
        } else {
          [result] = await pool.query(
            'insert into films(f_name, f_year, t_id) values(?,?,?)',
            [film.name, film.year, film.t_id]
          );

          const f_id = result.insertId;

          [result] = await pool.query(
            'insert into film_disk(d_id, f_id) values(?,?)',
            [d_id, f_id]
          );

          for (let country of film.countries) {
            const temp = await pool.query(
              'insert into film_count(f_id, c_id) values(?,?)',
              [f_id, country]
            );
          }
        }
      }
      res.status(201).send('ok');
    } else
      throw 'Неправильный заголовок x-request-type (check|add)';
  } catch (error) {
    console.log(error);

    res.status(400).json({ error: error });
  }
});

app.listen(port, () => {
  console.log(`Сервер запущен на http://localhost:${port}`);
});
