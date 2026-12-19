import express from 'express';
import session from 'express-session';
 

const app = express();
const port = 6767;

app.use(express.json());

app.use(session({ 
    secret: "IloveJujutsuKaisen_304kslfj_TRVP", 
    resave: false, 
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 1000*60*60*24*3
    }
})); 

app.get('/', (req, res) => {
    console.log('opa');
    res.json({ message: 'Привет, Express!' });
});

app.get('/api', (req,res) => {
    res.redirect("/api/dod");
    console.log("opa");
});

app.get('/api/dod', (req, res) => {
    res.status(234).send('Привет, Express!');
    console.log("popa");
});

app.listen(port, () => {
    console.log(`Сервер запущен на http://localhost:${port}`);
}); 