// Script para crear lecciones de ejemplo
const mysql = require('mysql2/promise');
require('dotenv').config();

const lessons = {
  english: [
    // A1 - Principiante
    {
      title: 'Números en Inglés',
      description: 'Aprende los números del 1 al 100 en inglés',
      level: 'A1',
      content: {
        steps: [
          { type: 'text', value: 'Los números básicos en inglés son fundamentales. Empecemos con los primeros 10:' },
          { type: 'text', value: '1 = one, 2 = two, 3 = three, 4 = four, 5 = five, 6 = six, 7 = seven, 8 = eight, 9 = nine, 10 = ten' },
          { type: 'quiz', question: '¿Cómo se dice "5" en inglés?', options: ['five', 'fife', 'fiv', 'fifee'], answer: 'five' },
          { type: 'quiz', question: '¿Cómo se dice "8" en inglés?', options: ['eit', 'eight', 'eigh', 'eitgh'], answer: 'eight' },
          { type: 'quiz', question: '¿Cómo se dice "10" en inglés?', options: ['ten', 'teen', 'twen', 'tenty'], answer: 'ten' }
        ]
      }
    },
    {
      title: 'Saludos y Presentaciones',
      description: 'Aprende a saludar y presentarte en inglés',
      level: 'A1',
      content: {
        steps: [
          { type: 'text', value: 'Los saludos más comunes en inglés:' },
          { type: 'text', value: 'Hello = Hola, Hi = Hola (informal), Good morning = Buenos días, Good afternoon = Buenas tardes, Good evening = Buenas noches' },
          { type: 'quiz', question: '¿Cómo saludas por la mañana?', options: ['Good morning', 'Good night', 'Good afternoon', 'Hello'], answer: 'Good morning' },
          { type: 'quiz', question: '¿Qué significa "Hello"?', options: ['Adiós', 'Hola', 'Gracias', 'Por favor'], answer: 'Hola' },
          { type: 'quiz', question: '¿Cómo te despiden en inglés?', options: ['Goodbye', 'Hello', 'Good morning', 'Welcome'], answer: 'Goodbye' }
        ]
      }
    },
    // A2 - Básico
    {
      title: 'Presente Simple',
      description: 'Aprende a usar el presente simple en inglés',
      level: 'A2',
      content: {
        steps: [
          { type: 'text', value: 'El presente simple se usa para hábitos y rutinas. Ejemplo: "I go to school every day"' },
          { type: 'quiz', question: 'Completa: "She ___ to work by bus"', options: ['go', 'goes', 'going', 'went'], answer: 'goes' },
          { type: 'quiz', question: 'Completa: "They ___ English classes"', options: ['has', 'have', 'having', 'had'], answer: 'have' },
          { type: 'quiz', question: '¿Cuál es correcto?', options: ['I am go', 'I go', 'I going', 'I goes'], answer: 'I go' }
        ]
      }
    },
    {
      title: 'Vocabulario: Familia',
      description: 'Aprende el vocabulario de la familia en inglés',
      level: 'A2',
      content: {
        steps: [
          { type: 'text', value: 'Vocabulario de familia: father (padre), mother (madre), brother (hermano), sister (hermana), son (hijo), daughter (hija)' },
          { type: 'quiz', question: '¿Cómo se dice "hermana" en inglés?', options: ['brother', 'sister', 'mother', 'father'], answer: 'sister' },
          { type: 'quiz', question: '¿Cómo se dice "hijo" en inglés?', options: ['daughter', 'son', 'brother', 'sister'], answer: 'son' },
          { type: 'quiz', question: '¿Cómo se dice "padre" en inglés?', options: ['mother', 'father', 'brother', 'sister'], answer: 'father' }
        ]
      }
    },
    // B1 - Intermedio
    {
      title: 'Pasado Simple',
      description: 'Aprende a usar el pasado simple correctamente',
      level: 'B1',
      content: {
        steps: [
          { type: 'text', value: 'El pasado simple se forma con -ed para verbos regulares. Ejemplo: "I walked to school yesterday"' },
          { type: 'quiz', question: 'Conjuga en pasado: "I ___ (go) to the store"', options: ['go', 'went', 'going', 'gone'], answer: 'went' },
          { type: 'quiz', question: 'Conjuga en pasado: "She ___ (study) English"', options: ['study', 'studied', 'studying', 'studies'], answer: 'studied' },
          { type: 'quiz', question: '¿Cuál es el pasado de "see"?', options: ['saw', 'seen', 'see', 'seeing'], answer: 'saw' }
        ]
      }
    },
    {
      title: 'Condicionales Tipo 1',
      description: 'Aprende a usar condicionales en inglés',
      level: 'B1',
      content: {
        steps: [
          { type: 'text', value: 'El primer condicional: If + presente simple, will + infinitivo. Ejemplo: "If it rains, I will stay home"' },
          { type: 'quiz', question: 'Completa: "If you ___ (study), you ___ (pass)"', options: ['study / will pass', 'studies / will pass', 'study / pass', 'studied / will pass'], answer: 'study / will pass' },
          { type: 'quiz', question: '¿Cuál es la estructura correcta del primer condicional?', options: ['If + presente / will + infinitivo', 'If + pasado / will + infinitivo', 'If + presente / presente', 'If + pasado / pasado'], answer: 'If + presente / will + infinitivo' }
        ]
      }
    },
    // B2 - Intermedio Alto
    {
      title: 'Voz Pasiva',
      description: 'Aprende a usar la voz pasiva en inglés',
      level: 'B2',
      content: {
        steps: [
          { type: 'text', value: 'La voz pasiva: be + past participle. Ejemplo: "The book was written by Shakespeare"' },
          { type: 'quiz', question: 'Convierte a pasiva: "They built the house"', options: ['The house was built', 'The house is built', 'The house was build', 'The house built'], answer: 'The house was built' },
          { type: 'quiz', question: 'Completa: "The letter ___ (send) yesterday"', options: ['was sent', 'is sent', 'was send', 'sent'], answer: 'was sent' }
        ]
      }
    },
    {
      title: 'Reported Speech',
      description: 'Aprende el estilo indirecto en inglés',
      level: 'B2',
      content: {
        steps: [
          { type: 'text', value: 'Reported speech cambia los tiempos verbales. "I am tired" -> He said he was tired' },
          { type: 'quiz', question: 'Convierte: "I will go" (he said)', options: ['He said he would go', 'He said he will go', 'He said he goes', 'He said he went'], answer: 'He said he would go' },
          { type: 'quiz', question: 'Convierte: "I have finished" (she said)', options: ['She said she had finished', 'She said she has finished', 'She said she finished', 'She said she finish'], answer: 'She said she had finished' }
        ]
      }
    },
    // C1 - Avanzado
    {
      title: 'Subjuntivo y Modales Avanzados',
      description: 'Aprende usos avanzados de modales y subjuntivo',
      level: 'C1',
      content: {
        steps: [
          { type: 'text', value: 'Modales avanzados: might have, could have, should have. Ejemplo: "You should have studied more"' },
          { type: 'quiz', question: 'Completa: "I wish I ___ (know) the answer"', options: ['knew', 'know', 'known', 'knowing'], answer: 'knew' },
          { type: 'quiz', question: 'Completa: "If I ___ (be) you, I would go"', options: ['were', 'was', 'am', 'be'], answer: 'were' }
        ]
      }
    },
    {
      title: 'Idioms y Expresiones',
      description: 'Aprende expresiones idiomáticas comunes',
      level: 'C1',
      content: {
        steps: [
          { type: 'text', value: 'Idioms comunes: "Break the ice", "Hit the nail on the head", "Once in a blue moon"' },
          { type: 'quiz', question: '¿Qué significa "Break the ice"?', options: ['Romper el hielo', 'Romper algo', 'Hacer frío', 'Ser amigable'], answer: 'Romper el hielo' },
          { type: 'quiz', question: '¿Qué significa "Once in a blue moon"?', options: ['Muy raramente', 'Muy frecuentemente', 'En la luna', 'Nunca'], answer: 'Muy raramente' }
        ]
      }
    },
    // C2 - Maestría
    {
      title: 'Lenguaje Formal y Académico',
      description: 'Aprende a usar lenguaje formal y académico',
      level: 'C2',
      content: {
        steps: [
          { type: 'text', value: 'Lenguaje académico: "Furthermore", "Nevertheless", "In conclusion", "To sum up"' },
          { type: 'quiz', question: 'Sinónimo formal de "but":', options: ['Nevertheless', 'However', 'Furthermore', 'Therefore'], answer: 'Nevertheless' },
          { type: 'quiz', question: 'Sinónimo formal de "also":', options: ['Furthermore', 'However', 'Nevertheless', 'Therefore'], answer: 'Furthermore' }
        ]
      }
    },
    {
      title: 'Literatura y Análisis',
      description: 'Análisis de textos literarios en inglés',
      level: 'C2',
      content: {
        steps: [
          { type: 'text', value: 'Técnicas literarias: metaphor, simile, alliteration, personification' },
          { type: 'quiz', question: '¿Qué es una "metaphor"?', options: ['Metáfora', 'Símil', 'Aliteración', 'Personificación'], answer: 'Metáfora' },
          { type: 'quiz', question: 'Ejemplo de "simile":', options: ['As white as snow', 'White snow', 'Snow is white', 'The white snow'], answer: 'As white as snow' }
        ]
      }
    }
  ],
  frances: [
    {
      title: 'Se présenter',
      description: 'Leçon 1: Se présenter',
      level: 'A1',
      content: {
        steps: [
          { type: 'text', value: '🇫🇷 Français – Leçon 1: Se présenter\n\nApprends à te présenter en français!' },
          { type: 'quiz', question: '"Bonjour" en français est:', options: ['Bonjour', 'Buongiorno', 'Guten Tag', 'Hello'], answer: 'Bonjour' },
          { type: 'quiz', question: 'Comment demande-t-on "Comment tu t\'appelles ?"?', options: ['Comment tu t\'appelles ?', 'Come ti chiami ?', 'Wie heißt du ?', 'What is your name?'], answer: 'Comment tu t\'appelles ?' },
          { type: 'quiz', question: '"Je m\'appelle Lucas" signifie:', options: ['Me llamo Lucas', 'Soy Lucas', 'Vivo en Francia', 'Trabajo en Francia'], answer: 'Me llamo Lucas' },
          { type: 'quiz', question: 'Comment dit-on "Je suis du Mexique"?', options: ['Je suis du Mexique', 'Sono del Messico', 'Ich komme aus Mexiko', 'I am from Mexico'], answer: 'Je suis du Mexique' },
          { type: 'quiz', question: '"Enchanté" s\'utilise pour:', options: ['Dire "Mucho gusto"', 'Dire "Gracias"', 'Dire "Hasta luego"', 'Dire "Por favor"'], answer: 'Dire "Mucho gusto"' }
        ]
      }
    },
    {
      title: 'Les Nombres',
      description: 'Apprendre les nombres',
      level: 'A1',
      content: {
        steps: [
          { type: 'text', value: '🇫🇷 Les nombres en français:\n1 = un, 2 = deux, 3 = trois, 4 = quatre, 5 = cinq, 6 = six, 7 = sept, 8 = huit, 9 = neuf, 10 = dix' },
          { type: 'quiz', question: 'Comment dit-on "deux" en français?', options: ['deux', 'trois', 'un', 'quatre'], answer: 'deux' },
          { type: 'quiz', question: 'Comment dit-on "cinq"?', options: ['quatre', 'cinq', 'six', 'sept'], answer: 'cinq' },
          { type: 'quiz', question: 'Quel nombre est "dix"?', options: ['8', '9', '10', '11'], answer: '10' }
        ]
      }
    },
    {
      title: 'Presente en Francés',
      description: 'Verbos en presente',
      level: 'A2',
      content: {
        steps: [
          { type: 'text', value: 'Conjugación del verbo être (ser): Je suis, Tu es, Il/Elle est, Nous sommes, Vous êtes, Ils/Elles sont' },
          { type: 'quiz', question: 'Conjuga: "Je ___ (être)"', options: ['suis', 'es', 'est', 'sommes'], answer: 'suis' },
          { type: 'quiz', question: 'Conjuga: "Tu ___ (être)"', options: ['suis', 'es', 'est', 'êtes'], answer: 'es' }
        ]
      }
    },
    {
      title: 'Vocabulario: Comida',
      description: 'Vocabulario de comida en francés',
      level: 'A2',
      content: {
        steps: [
          { type: 'text', value: 'Vocabulario: Pain = pan, Fromage = queso, Pomme = manzana, Lait = leche' },
          { type: 'quiz', question: '¿Cómo se dice "pan" en francés?', options: ['pain', 'fromage', 'pomme', 'lait'], answer: 'pain' },
          { type: 'quiz', question: '¿Cómo se dice "queso" en francés?', options: ['pain', 'fromage', 'pomme', 'lait'], answer: 'fromage' }
        ]
      }
    },
    {
      title: 'Pasado Compuesto',
      description: 'Passé composé',
      level: 'B1',
      content: {
        steps: [
          { type: 'text', value: 'El passé composé se forma con avoir/être + participio pasado. Ejemplo: "J\'ai mangé" = Yo comí' },
          { type: 'quiz', question: 'Conjuga: "J\'___ (manger)"', options: ['ai mangé', 'suis mangé', 'mange', 'mangé'], answer: 'ai mangé' },
          { type: 'quiz', question: 'Conjuga: "Il ___ (finir)"', options: ['a fini', 'est fini', 'finit', 'fini'], answer: 'a fini' }
        ]
      }
    },
    {
      title: 'Subjuntivo',
      description: 'Subjonctif',
      level: 'B1',
      content: {
        steps: [
          { type: 'text', value: 'El subjuntivo se usa después de expresiones como "il faut que". Ejemplo: "Il faut que je sois" = Es necesario que yo sea' },
          { type: 'quiz', question: 'Completa: "Il faut que je ___"', options: ['sois', 'suis', 'es', 'est'], answer: 'sois' },
          { type: 'quiz', question: 'Completa: "Il faut que tu ___ (aller)"', options: ['ailles', 'vas', 'va', 'allons'], answer: 'ailles' }
        ]
      }
    },
    {
      title: 'Condicional',
      description: 'Conditionnel',
      level: 'B2',
      content: {
        steps: [
          { type: 'text', value: 'El condicional: Je voudrais = Me gustaría, Tu irais = Tú irías' },
          { type: 'quiz', question: 'Conjuga condicional: "Je ___ (aller)"', options: ['irais', 'vais', 'allais', 'allé'], answer: 'irais' },
          { type: 'quiz', question: '¿Qué significa "Je voudrais"?', options: ['Me gustaría', 'Yo voy', 'Yo fui', 'Yo iré'], answer: 'Me gustaría' }
        ]
      }
    },
    {
      title: 'Plus-que-parfait',
      description: 'Tiempo pluscuamperfecto',
      level: 'B2',
      content: {
        steps: [
          { type: 'text', value: 'Plus-que-parfait: J\'avais mangé = Yo había comido' },
          { type: 'quiz', question: 'Conjuga: "J\'___ (finir)"', options: ['avais fini', 'ai fini', 'fini', 'finissais'], answer: 'avais fini' },
          { type: 'quiz', question: 'Conjuga: "Tu ___ (manger)"', options: ['avais mangé', 'as mangé', 'mangeais', 'mangé'], answer: 'avais mangé' }
        ]
      }
    },
    {
      title: 'Lenguaje Formal',
      description: 'Francés formal',
      level: 'C1',
      content: {
        steps: [
          { type: 'text', value: 'En francés formal se usa "vous" en lugar de "tu"' },
          { type: 'quiz', question: 'Forma formal de "tu"', options: ['vous', 'tu', 'toi', 'te'], answer: 'vous' },
          { type: 'quiz', question: '¿Cuál es la forma formal de "Comment allez-vous?"', options: ['¿Cómo está usted?', '¿Cómo estás?', '¿Qué tal?', '¿Cómo va?'], answer: '¿Cómo está usted?' }
        ]
      }
    },
    {
      title: 'Literatura Francesa',
      description: 'Análisis literario',
      level: 'C1',
      content: {
        steps: [
          { type: 'text', value: 'Autores franceses importantes: Victor Hugo, Molière, Voltaire' },
          { type: 'quiz', question: 'Autor de "Les Misérables"', options: ['Victor Hugo', 'Molière', 'Voltaire', 'Balzac'], answer: 'Victor Hugo' },
          { type: 'quiz', question: 'Autor de "Le Tartuffe"', options: ['Victor Hugo', 'Molière', 'Voltaire', 'Rousseau'], answer: 'Molière' }
        ]
      }
    },
    {
      title: 'Francés Académico',
      description: 'Lenguaje académico',
      level: 'C2',
      content: {
        steps: [
          { type: 'text', value: 'Conectores formales: Par conséquent, En outre, Néanmoins' },
          { type: 'quiz', question: 'Conector formal que significa "por consiguiente"', options: ['Par conséquent', 'En outre', 'Néanmoins', 'Cependant'], answer: 'Par conséquent' },
          { type: 'quiz', question: 'Conector que significa "además"', options: ['Par conséquent', 'En outre', 'Néanmoins', 'Cependant'], answer: 'En outre' }
        ]
      }
    },
    {
      title: 'Análisis Avanzado',
      description: 'Análisis profundo',
      level: 'C2',
      content: {
        steps: [
          { type: 'text', value: 'Técnicas literarias: métaphore, comparaison, allitération' },
          { type: 'quiz', question: '¿Qué es una "métaphore"?', options: ['Metáfora', 'Comparación', 'Aliteración', 'Personificación'], answer: 'Metáfora' },
          { type: 'quiz', question: 'Técnica de repetición de sonidos', options: ['Métaphore', 'Allitération', 'Comparaison', 'Personnification'], answer: 'Allitération' }
        ]
      }
    }
  ],
  aleman: [
    {
      title: 'Sich vorstellen',
      description: 'Lektion 1: Sich vorstellen',
      level: 'A1',
      content: {
        steps: [
          { type: 'text', value: '🇩🇪 Deutsch – Lektion 1: Sich vorstellen\n\nLerne, dich auf Deutsch vorzustellen!' },
          { type: 'quiz', question: 'Wie sagt man "Guten Morgen"?', options: ['Guten Morgen', 'Buongiorno', 'Bonjour', 'Good morning'], answer: 'Guten Morgen' },
          { type: 'quiz', question: '"Ich heiße Kareli" bedeutet:', options: ['Me llamo Kareli', 'Soy Kareli', 'Vivo en México', 'Trabajo en México'], answer: 'Me llamo Kareli' },
          { type: 'quiz', question: 'Wie fragt man "Woher kommst du?"?', options: ['Woher kommst du?', 'Di dove sei?', 'Tu es d\'où ?', 'Where are you from?'], answer: 'Woher kommst du?' },
          { type: 'quiz', question: '"Ich komme aus Mexiko" bedeutet:', options: ['Estoy en México', 'Soy de México', 'Trabajo en México', 'Vivo en México'], answer: 'Soy de México' },
          { type: 'quiz', question: 'Was bedeutet "Auf Wiedersehen"?', options: ['Adiós', 'Hola', 'Buenas tardes', 'Gracias'], answer: 'Adiós' }
        ]
      }
    },
    {
      title: 'Die Zahlen',
      description: 'Zahlen lernen',
      level: 'A1',
      content: {
        steps: [
          { type: 'text', value: '🇩🇪 Die Zahlen auf Deutsch:\n1 = eins, 2 = zwei, 3 = drei, 4 = vier, 5 = fünf, 6 = sechs, 7 = sieben, 8 = acht, 9 = neun, 10 = zehn' },
          { type: 'quiz', question: 'Wie sagt man "zwei" auf Deutsch?', options: ['zwei', 'drei', 'eins', 'vier'], answer: 'zwei' },
          { type: 'quiz', question: 'Wie sagt man "fünf"?', options: ['vier', 'fünf', 'sechs', 'sieben'], answer: 'fünf' },
          { type: 'quiz', question: 'Welche Zahl ist "zehn"?', options: ['8', '9', '10', '11'], answer: '10' }
        ]
      }
    },
    {
      title: 'Artículos',
      description: 'Der, die, das',
      level: 'A2',
      content: {
        steps: [
          { type: 'text', value: 'Artículos: Der (masculino), Die (femenino/plural), Das (neutro)' },
          { type: 'quiz', question: 'Artículo de "Haus" (casa)', options: ['das', 'der', 'die', 'den'], answer: 'das' },
          { type: 'quiz', question: 'Artículo de "Mann" (hombre)', options: ['das', 'der', 'die', 'den'], answer: 'der' }
        ]
      }
    },
    {
      title: 'Vocabulario: Casa',
      description: 'Wortschatz',
      level: 'A2',
      content: {
        steps: [
          { type: 'text', value: 'Vocabulario: Haus = casa, Zimmer = habitación, Tür = puerta, Fenster = ventana' },
          { type: 'quiz', question: '¿Cómo se dice "casa" en alemán?', options: ['Haus', 'Zimmer', 'Tür', 'Fenster'], answer: 'Haus' },
          { type: 'quiz', question: '¿Cómo se dice "habitación" en alemán?', options: ['Haus', 'Zimmer', 'Tür', 'Fenster'], answer: 'Zimmer' }
        ]
      }
    },
    {
      title: 'Perfekt',
      description: 'Tiempo perfecto',
      level: 'B1',
      content: {
        steps: [
          { type: 'text', value: 'Perfekt: Ich habe gegessen = Yo he comido, Ich bin gegangen = Yo he ido' },
          { type: 'quiz', question: 'Conjuga: "Ich ___ (essen)"', options: ['habe gegessen', 'bin gegessen', 'esse', 'aß'], answer: 'habe gegessen' },
          { type: 'quiz', question: 'Conjuga: "Er ___ (gehen)"', options: ['hat gegangen', 'ist gegangen', 'geht', 'ging'], answer: 'ist gegangen' }
        ]
      }
    },
    {
      title: 'Dativ y Akkusativ',
      description: 'Casos gramaticales',
      level: 'B1',
      content: {
        steps: [
          { type: 'text', value: 'Casos: Nominativ (sujeto), Akkusativ (objeto directo), Dativ (objeto indirecto)' },
          { type: 'quiz', question: 'Caso dativo de "der Mann"', options: ['dem Mann', 'den Mann', 'der Mann', 'des Mannes'], answer: 'dem Mann' },
          { type: 'quiz', question: 'Caso acusativo de "die Frau"', options: ['der Frau', 'die Frau', 'den Frau', 'das Frau'], answer: 'die Frau' }
        ]
      }
    },
    {
      title: 'Konjunktiv II',
      description: 'Subjuntivo',
      level: 'B2',
      content: {
        steps: [
          { type: 'text', value: 'Konjunktiv II: Ich würde gehen = Yo iría' },
          { type: 'quiz', question: 'Conjuga: "Ich ___ (gehen)"', options: ['würde gehen', 'gehe', 'ging', 'gegangen'], answer: 'würde gehen' },
          { type: 'quiz', question: 'Conjuga: "Du ___ (kommen)"', options: ['würdest kommen', 'kommst', 'kamst', 'gekommen'], answer: 'würdest kommen' }
        ]
      }
    },
    {
      title: 'Genitiv',
      description: 'Caso genitivo',
      level: 'B2',
      content: {
        steps: [
          { type: 'text', value: 'Genitiv: Des Mannes = Del hombre, Der Frau = De la mujer' },
          { type: 'quiz', question: 'Genitivo de "der Mann"', options: ['des Mannes', 'der Mann', 'den Mann', 'dem Mann'], answer: 'des Mannes' },
          { type: 'quiz', question: 'Genitivo de "die Frau"', options: ['der Frau', 'die Frau', 'den Frau', 'das Frau'], answer: 'der Frau' }
        ]
      }
    },
    {
      title: 'Lenguaje Formal',
      description: 'Formelles Deutsch',
      level: 'C1',
      content: {
        steps: [
          { type: 'text', value: 'En alemán formal se usa "Sie" en lugar de "du"' },
          { type: 'quiz', question: 'Forma formal de "du"', options: ['Sie', 'du', 'ihr', 'euch'], answer: 'Sie' },
          { type: 'quiz', question: 'Conjugación formal de "sein" (ser)', options: ['Sie sind', 'du bist', 'ihr seid', 'Sie seid'], answer: 'Sie sind' }
        ]
      }
    },
    {
      title: 'Literatura Alemana',
      description: 'Deutsche Literatur',
      level: 'C1',
      content: {
        steps: [
          { type: 'text', value: 'Autores alemanes: Goethe, Schiller, Kafka, Brecht' },
          { type: 'quiz', question: 'Autor de "Faust"', options: ['Goethe', 'Schiller', 'Kafka', 'Brecht'], answer: 'Goethe' },
          { type: 'quiz', question: 'Autor de "Die Verwandlung"', options: ['Goethe', 'Schiller', 'Kafka', 'Brecht'], answer: 'Kafka' }
        ]
      }
    },
    {
      title: 'Alemán Académico',
      description: 'Wissenschaftliches Deutsch',
      level: 'C2',
      content: {
        steps: [
          { type: 'text', value: 'Conectores formales: Folglich, Demzufolge, Allerdings' },
          { type: 'quiz', question: 'Conector formal que significa "por consiguiente"', options: ['Folglich', 'Allerdings', 'Jedoch', 'Deshalb'], answer: 'Folglich' },
          { type: 'quiz', question: 'Conector que significa "sin embargo"', options: ['Folglich', 'Allerdings', 'Deshalb', 'Dennoch'], answer: 'Allerdings' }
        ]
      }
    },
    {
      title: 'Análisis Profundo',
      description: 'Tiefe Analyse',
      level: 'C2',
      content: {
        steps: [
          { type: 'text', value: 'Técnicas literarias: Metapher, Vergleich, Alliteration' },
          { type: 'quiz', question: '¿Qué es una "Metapher"?', options: ['Metáfora', 'Comparación', 'Aliteración', 'Personificación'], answer: 'Metapher' },
          { type: 'quiz', question: 'Técnica de repetición de sonidos', options: ['Metapher', 'Alliteration', 'Vergleich', 'Personifikation'], answer: 'Alliteration' }
        ]
      }
    }
  ],
  italiano: [
    {
      title: 'Presentarti',
      description: 'Lezione 1: Presentarti',
      level: 'A1',
      content: {
        steps: [
          { type: 'text', value: '🇮🇹 Italiano – Lezione 1: Presentarti\n\nImpara a presentarti in italiano!' },
          { type: 'quiz', question: 'Come si dice "Ciao" in italiano?', options: ['Salut', 'Hallo', 'Ciao', 'Bonjour'], answer: 'Ciao' },
          { type: 'quiz', question: 'Come si chiede "Come ti chiami?"?', options: ['Wie heißt du?', 'Come ti chiami?', 'Comment tu t\'appelles ?', 'What is your name?'], answer: 'Come ti chiami?' },
          { type: 'quiz', question: '"Mi chiamo Ana" significa:', options: ['Mi chiamo Ana', 'Je m\'appelle Ana', 'Ich heiße Ana', 'My name is Ana'], answer: 'Mi chiamo Ana' },
          { type: 'quiz', question: '"Sono del Messico" in italiano è:', options: ['Je suis du Mexique', 'Sono del Messico', 'Ich komme aus Mexiko', 'I am from Mexico'], answer: 'Sono del Messico' },
          { type: 'quiz', question: 'Cosa significa "Piacere"?', options: ['Mucho gusto', 'Grazie', 'Hasta luego', 'Per favore'], answer: 'Mucho gusto' }
        ]
      }
    },
    {
      title: 'I Numeri',
      description: 'Impara i numeri',
      level: 'A1',
      content: {
        steps: [
          { type: 'text', value: '🇮🇹 I numeri in italiano:\n1 = uno, 2 = due, 3 = tre, 4 = quattro, 5 = cinque, 6 = sei, 7 = sette, 8 = otto, 9 = nove, 10 = dieci' },
          { type: 'quiz', question: 'Come si dice "due" in italiano?', options: ['due', 'tre', 'uno', 'quattro'], answer: 'due' },
          { type: 'quiz', question: 'Come si dice "cinque"?', options: ['quattro', 'cinque', 'sei', 'sette'], answer: 'cinque' },
          { type: 'quiz', question: 'Quale numero è "dieci"?', options: ['8', '9', '10', '11'], answer: '10' }
        ]
      }
    },
    {
      title: 'Presente',
      description: 'Presente indicativo',
      level: 'A2',
      content: {
        steps: [
          { type: 'text', value: 'Conjugación del verbo essere (ser): Io sono, Tu sei, Lui/Lei è, Noi siamo, Voi siete, Loro sono' },
          { type: 'quiz', question: 'Conjuga: "Io ___ (essere)"', options: ['sono', 'sei', 'è', 'siamo'], answer: 'sono' },
          { type: 'quiz', question: 'Conjuga: "Tu ___ (essere)"', options: ['sono', 'sei', 'è', 'siete'], answer: 'sei' }
        ]
      }
    },
    {
      title: 'Vocabulario: Comida',
      description: 'Cibo',
      level: 'A2',
      content: {
        steps: [
          { type: 'text', value: 'Vocabulario: Pane = pan, Formaggio = queso, Mela = manzana, Latte = leche' },
          { type: 'quiz', question: '¿Cómo se dice "pan" en italiano?', options: ['pane', 'formaggio', 'mela', 'latte'], answer: 'pane' },
          { type: 'quiz', question: '¿Cómo se dice "queso" en italiano?', options: ['pane', 'formaggio', 'mela', 'latte'], answer: 'formaggio' }
        ]
      }
    },
    {
      title: 'Passato Prossimo',
      description: 'Tiempo perfecto',
      level: 'B1',
      content: {
        steps: [
          { type: 'text', value: 'Passato prossimo: Ho mangiato = He comido, Sono andato = He ido' },
          { type: 'quiz', question: 'Conjuga: "Ho ___ (mangiare)"', options: ['mangiato', 'mangiato', 'mangio', 'mangiavo'], answer: 'mangiato' },
          { type: 'quiz', question: 'Conjuga: "Sono ___ (andare)"', options: ['andato', 'andato', 'vado', 'andavo'], answer: 'andato' }
        ]
      }
    },
    {
      title: 'Congiuntivo',
      description: 'Subjuntivo',
      level: 'B1',
      content: {
        steps: [
          { type: 'text', value: 'Congiuntivo: Che io sia = Que yo sea, Che tu vada = Que tú vayas' },
          { type: 'quiz', question: 'Completa: "Che io ___"', options: ['sia', 'sono', 'sei', 'è'], answer: 'sia' },
          { type: 'quiz', question: 'Completa: "Che tu ___ (andare)"', options: ['vada', 'vai', 'va', 'andiamo'], answer: 'vada' }
        ]
      }
    },
    {
      title: 'Condizionale',
      description: 'Condicional',
      level: 'B2',
      content: {
        steps: [
          { type: 'text', value: 'Condizionale: Vorrei = Me gustaría, Andrei = Iría' },
          { type: 'quiz', question: 'Conjuga: "Io ___ (andare)"', options: ['andrei', 'vado', 'andavo', 'andato'], answer: 'andrei' },
          { type: 'quiz', question: '¿Qué significa "Vorrei"?', options: ['Me gustaría', 'Yo voy', 'Yo fui', 'Yo iré'], answer: 'Me gustaría' }
        ]
      }
    },
    {
      title: 'Trapassato',
      description: 'Pluscuamperfecto',
      level: 'B2',
      content: {
        steps: [
          { type: 'text', value: 'Trapassato: Avevo mangiato = Había comido' },
          { type: 'quiz', question: 'Conjuga: "Avevo ___"', options: ['mangiato', 'mangiato', 'mangio', 'mangiavo'], answer: 'mangiato' },
          { type: 'quiz', question: 'Conjuga: "Era ___ (andare)"', options: ['andato', 'andato', 'vado', 'andavo'], answer: 'andato' }
        ]
      }
    },
    {
      title: 'Lenguaje Formal',
      description: 'Italiano formale',
      level: 'C1',
      content: {
        steps: [
          { type: 'text', value: 'En italiano formal se usa "Lei" en lugar de "tu"' },
          { type: 'quiz', question: 'Forma formal de "tu"', options: ['Lei', 'tu', 'voi', 'te'], answer: 'Lei' },
          { type: 'quiz', question: 'Conjugación formal de "essere" (ser)', options: ['Lei è', 'tu sei', 'voi siete', 'Lei sei'], answer: 'Lei è' }
        ]
      }
    },
    {
      title: 'Literatura Italiana',
      description: 'Letteratura italiana',
      level: 'C1',
      content: {
        steps: [
          { type: 'text', value: 'Autores italianos: Dante, Petrarca, Boccaccio, Manzoni' },
          { type: 'quiz', question: 'Autor de "Divina Commedia"', options: ['Dante', 'Petrarca', 'Boccaccio', 'Manzoni'], answer: 'Dante' },
          { type: 'quiz', question: 'Autor de "I Promessi Sposi"', options: ['Dante', 'Petrarca', 'Boccaccio', 'Manzoni'], answer: 'Manzoni' }
        ]
      }
    },
    {
      title: 'Italiano Académico',
      description: 'Linguaggio accademico',
      level: 'C2',
      content: {
        steps: [
          { type: 'text', value: 'Conectores formales: Pertanto, Inoltre, Tuttavia' },
          { type: 'quiz', question: 'Conector formal que significa "por tanto"', options: ['Pertanto', 'Inoltre', 'Tuttavia', 'Comunque'], answer: 'Pertanto' },
          { type: 'quiz', question: 'Conector que significa "además"', options: ['Pertanto', 'Inoltre', 'Tuttavia', 'Comunque'], answer: 'Inoltre' }
        ]
      }
    },
    {
      title: 'Análisis Avanzado',
      description: 'Analisi avanzata',
      level: 'C2',
      content: {
        steps: [
          { type: 'text', value: 'Técnicas literarias: Metafora, Similitudine, Allitterazione' },
          { type: 'quiz', question: '¿Qué es una "Metafora"?', options: ['Metáfora', 'Comparación', 'Aliteración', 'Personificación'], answer: 'Metáfora' },
          { type: 'quiz', question: 'Técnica de repetición de sonidos', options: ['Metafora', 'Allitterazione', 'Similitudine', 'Personificazione'], answer: 'Allitterazione' }
        ]
      }
    }
  ]
};

async function seedLessons() {
  let connection;
  try {
    console.log('🌱 Iniciando creación de lecciones de ejemplo...');
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'Karamelo3!!',
      database: process.env.DB_NAME || 'speaklexi_db'
    });

    console.log('✅ Conectado a la base de datos');

    // Obtener un usuario admin o crear uno temporal
    const [admins] = await connection.query("SELECT id FROM users WHERE role IN ('admin', 'teacher') LIMIT 1");
    let createdBy = admins.length > 0 ? admins[0].id : null;

    if (!createdBy) {
      // Si no hay admin, usar null (permitido por la BD)
      console.log('⚠️  No se encontró admin/teacher, usando null para created_by');
    }

    let totalCreated = 0;

    for (const [language, langLessons] of Object.entries(lessons)) {
      console.log(`\n📚 Creando lecciones para ${language}...`);
      
      for (const lesson of langLessons) {
        try {
          // Verificar si ya existe
          const [existing] = await connection.query(
            'SELECT id FROM lessons WHERE title = ? AND language = ? AND level = ?',
            [lesson.title, language, lesson.level]
          );

          if (existing.length > 0) {
            console.log(`  ✓ Lección "${lesson.title}" ya existe`);
            continue;
          }

          await connection.query(
            'INSERT INTO lessons (title, description, content, level, language, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
            [lesson.title, lesson.description, JSON.stringify(lesson.content), lesson.level, language, createdBy]
          );
          
          console.log(`  ✅ Creada: ${lesson.title} (${lesson.level})`);
          totalCreated++;
        } catch (err) {
          console.error(`  ❌ Error creando "${lesson.title}":`, err.message);
        }
      }
    }

    console.log(`\n🎉 ¡Completado! ${totalCreated} lecciones creadas`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

seedLessons();
