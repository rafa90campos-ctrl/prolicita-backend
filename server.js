import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Backend Pro Licita IA ativo" });
});

app.post("/analysis", async (req, res) => {
  try {
    const { editalText, margemLucro } = req.body;

    if (!editalText) {
      return res.status(400).json({ error: "Texto do edital não enviado" });
    }

    const prompt = `
Você é um especialista em licitações públicas brasileiras.
Analise APENAS o texto fornecido.
Não use conhecimento externo.
Se a informação não estiver no edital, retorne null.
Retorne SOMENTE um JSON válido.

Texto do edital:
${editalText}

Margem de lucro desejada: ${margemLucro}%
    `;

    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      temperature: 0.1,
      messages: [
        { role: "system", content: prompt }
      ]
    });

    const resposta = completion.choices[0].message.content;

    res.json(JSON.parse(resposta));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao analisar edital" });
  }
});

app.post("/qa", async (req, res) => {
  try {
    const { pergunta, contexto } = req.body;

    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "Responda apenas com base no contexto fornecido. Se não constar no edital, diga que a informação não foi localizada."
        },
        {
          role: "user",
          content: `CONTEXTO:\n${contexto}\n\nPERGUNTA:\n${pergunta}`
        }
      ]
    });

    res.json({ resposta: completion.choices[0].message.content });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro no Q&A" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Backend rodando na porta ${PORT}`);
});
