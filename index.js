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

const port = process.env.PORT || 10000;
app.listen(port, () => console.log(`Listening on port ${port}`));