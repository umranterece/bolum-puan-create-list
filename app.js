const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');

app.get('/', (req, res) => {
    res.render('index', { links: null, input: '', tip: '' });
});


app.post('/generate', (req, res) => {
    const userInput = req.body.departments || '';
    const selectedTip = req.body.tip;
    const inputList = userInput
        .split('\n')
        .map(name => name.trim())
        .filter(name => name.length > 0);

    const bolumler = JSON.parse(fs.readFileSync('bolumler.json', 'utf8'));

    const results = inputList.map(name => {
        const found = bolumler.find(b =>
            b.tip === selectedTip &&
            b.ad.toLowerCase().includes(name.toLowerCase())
        );

        if (found) {
            return {
                name: found.ad,
                link: found.puanLink,
                found: true
            };
        }
        return {
            name: name,
            link: null,
            found: false
        };
    });

    res.render('index', { links: results, input: userInput, tip: selectedTip });
});


const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});
