const express = require('express');
const app = express();
app.use(express.json());

const items = [];

app.get('/health', (req, res) => res.json({status: 'OK'}));

app.post('/items', (req, res) => {
    const name = req.body.name || 'unnamed';
    const newItem = {
        id: items.length + 1,
        name: name
    };
    items.push(newItem);
    res.status(201).json(newItem);
});

app.get('/items', (req, res) => res.json(items));

const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 10000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid PORT: expected an integer between 1 and 65535');
}

app.listen(port, host, () => {
    console.log(`Listening on http://${host}:${port}`);
});
