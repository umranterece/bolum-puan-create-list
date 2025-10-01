const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const app = express();

// Bölümler verisini uygulama başlangıcında yükle ve cache'le
let bolumlerData = null;

function loadBolumlerData() {
    if (bolumlerData) return bolumlerData;
    
    const possiblePaths = [
        path.join(__dirname, 'bolumler.json'),
        '/var/task/bolumler.json',
        './bolumler.json'
    ];
    
    for (const filePath of possiblePaths) {
        try {
            console.log(`Dosya yolu deneniyor: ${filePath}`);
            bolumlerData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
            console.log(`Başarıyla yüklendi: ${filePath}, ${bolumlerData.length} bölüm bulundu`);
            return bolumlerData;
        } catch (error) {
            console.log(`Dosya okunamadı: ${filePath} - ${error.message}`);
        }
    }
    
    throw new Error('bolumler.json dosyası hiçbir konumda bulunamadı');
}

// Uygulama başlangıcında veriyi yükle
try {
    loadBolumlerData();
} catch (error) {
    console.error('Uygulama başlatılamadı:', error.message);
    process.exit(1);
}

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

    // Cache'lenmiş veriyi kullan
    const bolumler = bolumlerData;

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
