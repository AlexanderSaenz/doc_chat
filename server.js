const express = require("express");
const multer = require("multer");
const fetch = require("node-fetch");
const FormData = require("form-data");
const cors = require('cors');

const app = express();
const upload = multer();

app.use(cors());
app.use(express.json());

// Endpoint para subir el archivo y obtener una sugerencia de nombre
app.post("/proxy/upload", upload.single("file"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No se envió ningún archivo" });
        }

        const formData = new FormData();
        formData.append("file", req.file.buffer, req.file.originalname);

        const response = await fetch("https://automations.gerens.edu.pe:5678/webhook/chatdoc", {
            method: "POST",
            body: formData,
        });

        const result = await response.json();
        res.json(result);
    } catch (error) {
        console.error("Error en el proxy /proxy/upload:", error);
        res.status(500).json({ error: "Error al enviar archivo al webhook" });
    }
});

// Nuevo endpoint para confirmar el nombre sugerido
app.post("/proxy/confirm", async (req, res) => {
    try {
        const { confirmedName } = req.body;
        if (!confirmedName) {
            return res.status(400).json({ error: "No se proporcionó un nombre para confirmar" });
        }
        
        // Reenvía la confirmación a un webhook de n8n
        // (Debes reemplazar la URL con tu webhook de confirmación)
        const response = await fetch("https://automations.gerens.edu.pe/webhook/confirm-name", { 
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ confirmedName }),
        });

        const result = await response.json();
        res.json(result);
    } catch (error) {
        console.error("Error en el proxy /proxy/confirm:", error);
        res.status(500).json({ error: "Error al confirmar el nombre" });
    }
});

// Nuevo endpoint para solicitar una nueva sugerencia de nombre
app.post("/proxy/retry", async (req, res) => {
    try {
        // Reenvía la petición para un nuevo nombre a un webhook de n8n
        // (Debes reemplazar la URL con tu webhook de reintento)
        const response = await fetch("https://automations.gerens.edu.pe/webhook/retry-name", {
            method: "POST",
        });

        const result = await response.json();
        res.json(result);
    } catch (error) {
        console.error("Error en el proxy /proxy/retry:", error);
        res.status(500).json({ error: "Error al solicitar otro nombre" });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`✅ Proxy escuchando en http://localhost:${PORT}`);
});