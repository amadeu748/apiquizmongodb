import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { connectDB } from './config/db.js';
import 'dotenv/config';

const app = express();
app.use(cors());
app.use(express.json());

// Conexão com o MongoDB na Atlas
// const mongoURI = process.env.MONGODB_URI;

// mongoose
//   .connect(mongoURI)
//   .then(() => console.log("Conectado ao MongoDB"))
//   .catch((err) => console.error("Erro ao conectar:", err));

// Conexão com o MongoDB local
// mongoose
//   .connect("mongodb://localhost:27017/quizDB")
//   .then(() => console.log("Conectado ao MongoDB"))
//   .catch((err) => console.error("Erro ao conectar:", err));

// Middleware de conexão antes das rotas
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('Erro ao conectar no MongoDB:', error);
    res.status(500).json({ erro: 'Falha na conexão com o banco de dados' });
  }
});

// Schema e Model
const PerguntaSchema = new mongoose.Schema({
  pergunta: String,
  opcoes: [String],
  correta: Number,
});
const Pergunta = mongoose.model("Pergunta", PerguntaSchema, "perguntas");

// Schema e Model do Ranking
const RankingSchema = new mongoose.Schema({
  nome: { type: String, required: true },
  pontuacao: { type: Number, required: true },
  data: { type: Date, default: Date.now }
});
const Ranking = mongoose.model('Ranking', RankingSchema, 'ranking');

// Rota GET para buscar as perguntas do quiz
app.get("/api/perguntas", async (req, res) => {
  try {
    const perguntas = await Pergunta.find(); 

    function embaralhar(array) {
      for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
      }
      return array;
    }

    const itensAleatorios = embaralhar(perguntas);

    res.json(itensAleatorios);

  } catch (erro) {
    res.status(500).json({ erro: "Erro ao buscar perguntas" });
  }
});

// Rota POST para salvar uma nova pontuação
app.post('/api/ranking', async (req, res) => {
  try {
    const { nome, pontuacao } = req.body;
    const novoRegistro = new Ranking({ nome, pontuacao });
    await novoRegistro.save();
    res.status(201).json(novoRegistro);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao salvar pontuação' });
  }
});

// Rota GET para buscar os 10 melhores colocados
app.get('/api/ranking', async (req, res) => {
  try {
    // Ordena por pontuação decrescente (-1) e limita aos 10 primeiros
    const top10 = await Ranking.find().sort({ pontuacao: -1, data: 1 }).limit(10);
    res.json(top10);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar ranking' });
  }
});

export default app;