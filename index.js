const express = require('express');
const db = require('./database');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const swaggerDocument = YAML.load('./openapi.yaml');

const app = express();
app.use(express.json());

const PORT = 3000;

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Route d'accueil
app.get('/', (req, res) => {
  res.json("Registre de personnes! Choisissez le bon routage!");
});

// Récupérer toutes les personnes
app.get('/personnes', (req, res) => {
  db.all("SELECT * FROM personnes", [], (err, rows) => {
    if (err) { res.status(400).json({ "error": err.message }); return; }
    res.json({ "message": "success", "data": rows });
  });
});

// Récupérer une personne par ID
app.get('/personnes/:id', (req, res) => {
  db.get("SELECT * FROM personnes WHERE id = ?", [req.params.id], (err, row) => {
    if (err) { res.status(400).json({ "error": err.message }); return; }
    res.json({ "message": "success", "data": row });
  });
});

// Créer une nouvelle personne
app.post('/personnes', (req, res) => {
  const { nom, adresse } = req.body;
  db.run(`INSERT INTO personnes (nom, adresse) VALUES (?, ?)`, [nom, adresse], function(err) {
    if (err) { res.status(400).json({ "error": err.message }); return; }
    res.json({ "message": "success", "data": { id: this.lastID } });
  });
});

// Mettre à jour une personne
app.put('/personnes/:id', (req, res) => {
  const { nom, adresse } = req.body;
  db.run(`UPDATE personnes SET nom = ?, adresse = ? WHERE id = ?`,
    [nom, adresse, req.params.id], function(err) {
    if (err) { res.status(400).json({ "error": err.message }); return; }
    res.json({ "message": "success" });
  });
});

// Supprimer une personne
app.delete('/personnes/:id', (req, res) => {
  db.run(`DELETE FROM personnes WHERE id = ?`, req.params.id, function(err) {
    if (err) { res.status(400).json({ "error": err.message }); return; }
    res.json({ "message": "success" });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Swagger UI : http://localhost:${PORT}/api-docs`);
});