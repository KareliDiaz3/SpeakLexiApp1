// backend/auth/placement.routes.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticate } = require('../middleware/auth.middleware');

// Preguntas de examen por idioma
const PLACEMENT_QUESTIONS = {
  english: [
    { question: "Hello, how ___ you?", options: ["are", "is", "am", "be"], correct: 0 },
    { question: "I ___ a student.", options: ["am", "is", "are", "be"], correct: 0 },
    { question: "She ___ to school every day.", options: ["go", "goes", "going", "went"], correct: 1 },
    { question: "We ___ watching TV yesterday.", options: ["was", "were", "is", "are"], correct: 1 },
    { question: "I have ___ a book.", options: ["read", "reads", "reading", "readed"], correct: 0 },
    { question: "He ___ speak three languages.", options: ["can", "could", "will", "should"], correct: 0 },
    { question: "If I ___ rich, I would travel.", options: ["am", "was", "were", "be"], correct: 2 },
    { question: "The book ___ by many people.", options: ["read", "reads", "is read", "are read"], correct: 2 },
    { question: "I wish I ___ more time.", options: ["have", "had", "has", "having"], correct: 1 },
    { question: "By next year, I ___ finished my studies.", options: ["will", "will have", "have", "had"], correct: 1 }
  ],
  frances: [
    { question: "Bonjour, comment ___ vous?", options: ["êtes", "est", "sont", "sommes"], correct: 0 },
    { question: "Je ___ étudiant.", options: ["suis", "es", "est", "sommes"], correct: 0 },
    { question: "Elle ___ à l'école tous les jours.", options: ["va", "vas", "allez", "vont"], correct: 0 },
    { question: "Nous ___ regardé la télé hier.", options: ["avons", "avez", "a", "ont"], correct: 0 },
    { question: "J'ai ___ un livre.", options: ["lu", "lire", "lis", "lisez"], correct: 0 },
    { question: "Il ___ parler trois langues.", options: ["peut", "peux", "pouvons", "peuvent"], correct: 0 },
    { question: "Si j'___ riche, je voyagerais.", options: ["étais", "suis", "serais", "serai"], correct: 0 },
    { question: "Le livre ___ par beaucoup de gens.", options: ["est lu", "sont lus", "lit", "lisez"], correct: 0 },
    { question: "Je souhaite que je ___ plus de temps.", options: ["aie", "ai", "as", "a"], correct: 0 },
    { question: "L'année prochaine, j'___ fini mes études.", options: ["aurai", "aurais", "ai", "avais"], correct: 0 }
  ],
  aleman: [
    { question: "Hallo, wie ___ du?", options: ["bist", "ist", "sind", "seid"], correct: 0 },
    { question: "Ich ___ Student.", options: ["bin", "bist", "ist", "sind"], correct: 0 },
    { question: "Sie ___ jeden Tag zur Schule.", options: ["geht", "gehst", "gehen", "gehe"], correct: 0 },
    { question: "Wir ___ gestern fernsehen.", options: ["haben", "hat", "hast", "hatt"], correct: 0 },
    { question: "Ich habe ein Buch ___.", options: ["gelesen", "lesen", "liest", "lest"], correct: 0 },
    { question: "Er ___ drei Sprachen sprechen.", options: ["kann", "können", "könnt", "könnte"], correct: 0 },
    { question: "Wenn ich reich ___, würde ich reisen.", options: ["wäre", "bin", "bist", "sind"], correct: 0 },
    { question: "Das Buch ___ von vielen Menschen gelesen.", options: ["wird", "werden", "wirst", "werdet"], correct: 0 },
    { question: "Ich wünschte, ich ___ mehr Zeit.", options: ["hätte", "habe", "hast", "hat"], correct: 0 },
    { question: "Nächstes Jahr ___ ich mein Studium beendet.", options: ["werde", "würde", "habe", "hatte"], correct: 0 }
  ],
  italiano: [
    { question: "Ciao, come ___ tu?", options: ["stai", "sei", "siamo", "sono"], correct: 1 },
    { question: "Io ___ studente.", options: ["sono", "sei", "è", "siamo"], correct: 0 },
    { question: "Lei ___ a scuola ogni giorno.", options: ["va", "vai", "andiamo", "vanno"], correct: 0 },
    { question: "Noi ___ guardato la TV ieri.", options: ["abbiamo", "avete", "ha", "hanno"], correct: 0 },
    { question: "Ho ___ un libro.", options: ["letto", "leggere", "leggi", "leggete"], correct: 0 },
    { question: "Lui ___ parlare tre lingue.", options: ["può", "puoi", "possiamo", "possono"], correct: 0 },
    { question: "Se ___ ricco, viaggerei.", options: ["fossi", "sono", "sei", "siamo"], correct: 0 },
    { question: "Il libro ___ da molte persone.", options: ["è letto", "sono letti", "legge", "leggete"], correct: 0 },
    { question: "Vorrei che ___ più tempo.", options: ["avessi", "ho", "hai", "ha"], correct: 0 },
    { question: "L'anno prossimo ___ finito i miei studi.", options: ["avrò", "avrei", "ho", "avevo"], correct: 0 }
  ]
};

// Obtener preguntas del examen
router.get('/questions', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId;
    const [user] = await pool.query('SELECT lenguaje FROM users WHERE id = ?', [userId]);
    const language = user[0]?.lenguaje || 'english';
    
    const questions = PLACEMENT_QUESTIONS[language] || PLACEMENT_QUESTIONS.english;
    // Mezclar preguntas y devolver solo 10
    const shuffled = questions.sort(() => 0.5 - Math.random()).slice(0, 10);
    res.json({ questions: shuffled, language });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener preguntas' });
  }
});

// Calcular nivel basado en respuestas
router.post('/submit', authenticate, async (req, res) => {
  try {
    const { answers } = req.body; // Array de índices de respuestas
    const userId = req.user.userId;
    
    const [user] = await pool.query('SELECT lenguaje FROM users WHERE id = ?', [userId]);
    const language = user[0]?.lenguaje || 'english';
    const questions = PLACEMENT_QUESTIONS[language] || PLACEMENT_QUESTIONS.english;
    
    let correct = 0;
    questions.slice(0, answers.length).forEach((q, idx) => {
      if (answers[idx] === q.correct) correct++;
    });
    
    const percentage = (correct / answers.length) * 100;
    let level;
    
    if (percentage >= 80) level = 'C1';
    else if (percentage >= 65) level = 'B2';
    else if (percentage >= 50) level = 'B1';
    else if (percentage >= 35) level = 'A2';
    else level = 'A1';
    
    // Guardar nivel
    await pool.query(
      'INSERT INTO user_language_levels (user_id, language, level) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE level = ?',
      [userId, language, level, level]
    );
    
    await pool.query('UPDATE users SET level = ? WHERE id = ?', [level, userId]);
    
    res.json({ level, score: correct, total: answers.length, percentage });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al procesar examen' });
  }
});

module.exports = router;


