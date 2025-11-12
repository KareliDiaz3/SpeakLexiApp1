// Frontend/js/lessons.js
const API_LESS = 'http://localhost:3001/api/lessons';

async function getJSON(url, auth=false) {
  const opts = { headers: {} };
  if (auth) {
    const t = localStorage.getItem('speaklexi_token');
    if (!t) throw new Error('No autorizado');
    opts.headers['Authorization'] = 'Bearer ' + t;
  }
  const res = await fetch(url, opts);
  return res.json();
}

async function loadLessons() {
  try {
    // Obtener idioma y nivel del usuario
    const user = JSON.parse(localStorage.getItem('speaklexi_user') || '{}');
    const language = user.lenguaje || 'english';
    const userLevel = user.level || 'A1';
    
    const list = await getJSON(`${API_LESS}/?language=${language}`);
    const container = document.getElementById('lessons');
    const noLessons = document.getElementById('no-lessons');
    if (!container) return;
    container.innerHTML = '';
    
    // Filtrar lecciones por nivel del usuario (mostrar su nivel y niveles inferiores)
    const levelOrder = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const userLevelIndex = levelOrder.indexOf(userLevel);
    const availableLevels = levelOrder.slice(0, userLevelIndex + 1);
    
    const filteredLessons = list.filter(l => availableLevels.includes(l.level));
    
    if (filteredLessons.length === 0) {
      container.style.display = 'none';
      if (noLessons) noLessons.style.display = 'block';
      return;
    }
    
    if (noLessons) noLessons.style.display = 'none';
    container.style.display = 'grid';
    
    // Agrupar por nivel
    const lessonsByLevel = {};
    filteredLessons.forEach(l => {
      if (!lessonsByLevel[l.level]) {
        lessonsByLevel[l.level] = [];
      }
      lessonsByLevel[l.level].push(l);
    });
    
    // Mostrar por nivel
    Object.keys(lessonsByLevel).sort().forEach(level => {
      const levelHeader = document.createElement('div');
      levelHeader.className = 'level-group-header';
      levelHeader.innerHTML = `<h3 style="margin: 30px 0 15px 0; color: #0ea5e9; font-size: 20px; grid-column: 1 / -1;">Nivel ${level}</h3>`;
      container.appendChild(levelHeader);
      
      lessonsByLevel[level].forEach(l => {
        // Verificar si está completada
        const card = document.createElement('div');
        card.className = 'card lesson-card';
        
        // Obtener progreso si existe
        const token = localStorage.getItem('speaklexi_token');
        fetch(`http://localhost:3001/api/lessons/${l.id}/progress`, {
          headers: { 'Authorization': 'Bearer ' + token }
        })
        .then(res => res.json())
        .then(progress => {
          if (progress.completed) {
            card.classList.add('completed');
            card.innerHTML = `
              <div class="lesson-header">
                <h3>${l.title} ✅</h3>
                <span class="badge-completed">Completada</span>
              </div>
              <p>${l.description || ''}</p>
              <p style="font-size: 12px; color: #10b981; font-weight: 600;">Puntuación: ${progress.score || 0}%</p>
              <button onclick="openLesson(${l.id})" class="btn-review">Repasar</button>
            `;
          } else {
            card.innerHTML = `
              <div class="lesson-header">
                <h3>${l.title}</h3>
                <span class="badge-level">${l.level}</span>
              </div>
              <p>${l.description || ''}</p>
              <button onclick="openLesson(${l.id})" class="btn-start">Comenzar</button>
            `;
          }
        })
        .catch(() => {
          // Si no hay progreso, mostrar como nueva
          card.innerHTML = `
            <div class="lesson-header">
              <h3>${l.title}</h3>
              <span class="badge-level">${l.level}</span>
            </div>
            <p>${l.description || ''}</p>
            <button onclick="openLesson(${l.id})" class="btn-start">Comenzar</button>
          `;
        });
        
        container.appendChild(card);
      });
    });
  } catch (err) {
    console.error(err);
    const container = document.getElementById('lessons');
    if (container) {
      container.innerHTML = '<p style="color: #ef4444;">Error al cargar lecciones. Intenta recargar la página.</p>';
    }
  }
}

function openLesson(id) {
  window.location = `lesson.html?id=${id}`;
}

async function loadLessonPage() {
  try {
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if (!id) {
      document.getElementById('lesson-body').innerHTML = '<p>ID de lección no proporcionado</p>';
      return;
    }
    const lesson = await getJSON(`${API_LESS}/${id}`);
    document.getElementById('lesson-title').innerText = lesson.title || 'Lección';
    
    const content = lesson.content ? (typeof lesson.content === 'string' ? JSON.parse(lesson.content) : lesson.content) : null;
    const area = document.getElementById('lesson-body');
    area.innerHTML = '';
    
    if (lesson.description) {
      area.innerHTML += `<p style="color: #666; font-size: 16px; margin-bottom: 20px;">${lesson.description}</p>`;
    }
    
    if (content && content.steps) {
      content.steps.forEach((s, idx) => {
        if (s.type === 'text') {
          area.innerHTML += `<div style="margin-bottom: 20px;"><p style="font-size: 16px; line-height: 1.6;">${s.value}</p></div>`;
        }
        if (s.type === 'quiz') {
          // Si tiene opciones, mostrar opción múltiple con botones bonitos
          if (s.options && s.options.length > 0) {
            let optionsHtml = '';
            s.options.forEach((option, optIdx) => {
              const isCorrect = optIdx === s.correct;
              optionsHtml += `
                <label class="quiz-option-btn" data-question-idx="${idx}" data-option-idx="${optIdx}" data-correct="${isCorrect}">
                  <input type="radio" name="quiz_${idx}" value="${option}" data-correct-index="${s.correct}" style="display: none;">
                  <span class="option-text">${option}</span>
                </label>
              `;
            });
            area.innerHTML += `<div class="quiz-container">
              <p class="quiz-question">${s.question}</p>
              <div class="quiz-options-grid" id="quiz_options_${idx}">${optionsHtml}</div>
            </div>`;
          } else {
            // Fallback a input de texto si no hay opciones
            area.innerHTML += `<div class="quiz-container">
              <p class="quiz-question">${s.question}</p>
              <input id="answer_${idx}" data-answer="${s.answer || ''}" placeholder="Escribe la respuesta" class="quiz-text-input">
            </div>`;
          }
        }
      });
      area.innerHTML += `<button id="finish-btn" class="btn" style="margin-top: 20px;">Terminar lección</button>`;
      
      // Agregar estilos mejorados para los botones de opción múltiple
      const style = document.createElement('style');
      style.textContent = `
        .quiz-container {
          background: white;
          padding: 25px;
          border-radius: 16px;
          margin: 20px 0;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        body.dark-mode .quiz-container {
          background: #1e293b !important;
        }
        .quiz-question {
          font-weight: 600;
          margin-bottom: 20px;
          font-size: 18px;
          color: #333;
          line-height: 1.5;
        }
        body.dark-mode .quiz-question {
          color: #e2e8f0 !important;
        }
        .quiz-options-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-top: 15px;
        }
        .quiz-option-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px 24px;
          background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
          border: 3px solid #e9ecef;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          font-size: 16px;
          font-weight: 500;
          text-align: center;
          min-height: 60px;
          position: relative;
        }
        body.dark-mode .quiz-option-btn {
          background: linear-gradient(135deg, #334155 0%, #1e293b 100%) !important;
          border-color: #475569 !important;
          color: #e2e8f0 !important;
        }
        .quiz-option-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 6px 16px rgba(0,0,0,0.15);
          border-color: #0ea5e9;
          background: linear-gradient(135deg, #f0f9ff 0%, #ffffff 100%);
        }
        body.dark-mode .quiz-option-btn:hover {
          border-color: #60a5fa !important;
          background: linear-gradient(135deg, #1e3a5f 0%, #1e293b 100%) !important;
          box-shadow: 0 6px 16px rgba(96, 165, 250, 0.3) !important;
        }
        .quiz-option-btn input[type="radio"]:checked + .option-text,
        .quiz-option-btn.selected {
          background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%) !important;
          border-color: #0ea5e9 !important;
          color: white !important;
          box-shadow: 0 4px 12px rgba(14, 165, 233, 0.4);
        }
        body.dark-mode .quiz-option-btn.selected {
          background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%) !important;
          border-color: #60a5fa !important;
          color: white !important;
        }
        .quiz-option-btn .option-text {
          pointer-events: none;
          width: 100%;
        }
        .quiz-text-input {
          width: 100%;
          padding: 14px;
          border-radius: 10px;
          border: 2px solid #e9ecef;
          font-size: 16px;
          margin-top: 10px;
        }
        body.dark-mode .quiz-text-input {
          background: #334155 !important;
          border-color: #475569 !important;
          color: #e2e8f0 !important;
        }
        .quiz-text-input:focus {
          outline: none;
          border-color: #0ea5e9;
          box-shadow: 0 0 0 4px rgba(14, 165, 233, 0.1);
        }
        body.dark-mode .quiz-text-input:focus {
          border-color: #60a5fa !important;
          box-shadow: 0 0 0 4px rgba(96, 165, 250, 0.2) !important;
        }
      `;
      document.head.appendChild(style);
      
      // Agregar eventos para los botones de opción múltiple
      setTimeout(() => {
        document.querySelectorAll('.quiz-option-btn').forEach(btn => {
          btn.addEventListener('click', function() {
            const questionIdx = this.dataset.questionIdx;
            const radio = this.querySelector('input[type="radio"]');
            if (radio) {
              radio.checked = true;
              // Remover selección de otras opciones del mismo grupo
              document.querySelectorAll(`input[name="${radio.name}"]`).forEach(r => {
                r.closest('.quiz-option-btn')?.classList.remove('selected');
              });
              // Agregar selección a esta opción
              this.classList.add('selected');
            }
          });
        });
      }, 100);
      
      document.getElementById('finish-btn').addEventListener('click', async () => {
        // compute score
        let score = 0;
        let totalQuestions = 0;
        
        // Verificar respuestas de opción múltiple
        const radioInputs = document.querySelectorAll('input[type="radio"]');
        const processedGroups = new Set();
        radioInputs.forEach(radio => {
          const groupName = radio.name;
          if (!processedGroups.has(groupName)) {
            processedGroups.add(groupName);
            const selected = document.querySelector(`input[name="${groupName}"]:checked`);
            if (selected) {
              totalQuestions++;
              const questionIndex = parseInt(groupName.split('_')[1]);
              const correctIndex = parseInt(selected.dataset.correctIndex);
              const selectedIndex = Array.from(document.querySelectorAll(`input[name="${groupName}"]`)).indexOf(selected);
              
              // Verificar si la opción seleccionada es la correcta
              if (selectedIndex === correctIndex) {
                score += 10;
              }
            }
          }
        });
        
        // Verificar inputs de texto (fallback)
        const inputs = document.querySelectorAll('[id^="answer_"]');
        inputs.forEach(inp => {
          if (inp.value.trim()) {
            totalQuestions++;
            const ans = inp.dataset.answer || '';
            if (inp.value.trim().toLowerCase() === ans.trim().toLowerCase()) score += 10;
          }
        });
        
        const finalScore = totalQuestions > 0 ? Math.round((score / (totalQuestions * 10)) * 100) : 0;
        
        try {
          const token = localStorage.getItem('speaklexi_token');
          if (!token) {
            alert('No autenticado');
            window.location.href = 'index.html';
            return;
          }
          
          const res = await fetch('http://localhost:3001/api/lessons/complete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
            body: JSON.stringify({ lessonId: Number(id), score: finalScore })
          });
          const j = await res.json();
          
          if (j.rewards) {
            showProgressModal(finalScore, j.rewards, j.stats);
          } else {
            alert(j.message || j.error || (`Puntuación: ${finalScore}%`));
            window.location = 'dashboard.html';
          }
        } catch (err) {
          console.error(err);
          alert('Error enviando progreso');
        }
      });
    } else if (lesson.content && typeof lesson.content === 'string') {
      // Si el contenido es texto plano
      area.innerHTML += `<div style="margin-bottom: 20px;"><p style="font-size: 16px; line-height: 1.6; white-space: pre-wrap;">${lesson.content}</p></div>`;
      area.innerHTML += `<button id="finish-btn" class="btn" style="margin-top: 20px;">Marcar como completada</button>`;
      document.getElementById('finish-btn').addEventListener('click', async () => {
        try {
          const token = localStorage.getItem('speaklexi_token');
          if (!token) {
            alert('No autenticado');
            window.location.href = 'index.html';
            return;
          }
          const res = await fetch('http://localhost:3001/api/lessons/complete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
            body: JSON.stringify({ lessonId: Number(id), score: 100 })
          });
          const j = await res.json();
          
          if (j.rewards) {
            showProgressModal(100, j.rewards, j.stats);
          } else {
            alert(j.message || 'Lección completada');
            window.location = 'dashboard.html';
          }
        } catch (err) {
          console.error(err);
          alert('Error enviando progreso');
        }
      });
    } else {
      area.innerHTML = '<p>Contenido no disponible</p>';
    }
  } catch (err) {
    console.error(err);
    document.getElementById('lesson-body').innerHTML = '<p>Error al cargar la lección</p>';
  }
}

function showProgressModal(score, rewards, stats) {
  const modal = document.createElement('div');
  modal.style.cssText = `
    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.7); z-index: 10000;
    display: flex; align-items: center; justify-content: center;
    animation: fadeIn 0.3s ease;
  `;
  
  // Mensajes motivacionales según la puntuación
  const motivationalMessages = {
    perfect: ['¡Perfecto! 🌟', '¡Increíble trabajo! 🚀', '¡Eres un genio! 💎', '¡Excelente! ⭐'],
    great: ['¡Muy bien! 🎯', '¡Buen trabajo! 👍', '¡Sigue así! 💪', '¡Estás mejorando! 📈'],
    good: ['¡Bien hecho! ✅', '¡Vas por buen camino! 🗺️', '¡Sigue practicando! 📚', '¡No te rindas! 💪'],
    ok: ['¡Sigue intentando! 🔄', '¡La práctica hace al maestro! 🎓', '¡Cada día mejor! 📅', '¡No te desanimes! 🌱']
  };
  
  let messageCategory = 'ok';
  let message = '';
  if (score >= 90) {
    messageCategory = 'perfect';
    message = motivationalMessages.perfect[Math.floor(Math.random() * motivationalMessages.perfect.length)];
  } else if (score >= 70) {
    messageCategory = 'great';
    message = motivationalMessages.great[Math.floor(Math.random() * motivationalMessages.great.length)];
  } else if (score >= 50) {
    messageCategory = 'good';
    message = motivationalMessages.good[Math.floor(Math.random() * motivationalMessages.good.length)];
  } else {
    messageCategory = 'ok';
    message = motivationalMessages.ok[Math.floor(Math.random() * motivationalMessages.ok.length)];
  }
  
  const streakEmoji = stats.current_streak >= 7 ? '🔥' : stats.current_streak > 0 ? '⭐' : '';
  const streakText = stats.current_streak > 0 ? `${streakEmoji} Racha de ${stats.current_streak} días` : '';
  
  // Sonido de éxito (opcional, solo si el navegador lo permite)
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.frequency.value = score >= 90 ? 800 : 600;
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
  } catch (e) {
    // Ignorar errores de audio
  }
  
  modal.innerHTML = `
    <div style="background: white; padding: 40px; border-radius: 16px; max-width: 500px; text-align: center; box-shadow: 0 10px 40px rgba(0,0,0,0.3); animation: slideUp 0.4s ease;">
      <h2 style="color: #0ea5e9; margin-bottom: 10px; font-size: 28px;">${message}</h2>
      <p style="color: #666; margin-bottom: 20px; font-size: 18px;">¡Lección Completada! 🎉</p>
      <div style="font-size: 64px; font-weight: bold; color: #10b981; margin: 20px 0; animation: bounce 0.6s ease;">
        ${score}%
      </div>
      <div style="margin: 30px 0;">
        <div style="display: flex; justify-content: space-around; margin: 20px 0;">
          <div style="animation: fadeInUp 0.5s ease 0.1s both;">
            <div style="font-size: 32px;">💰</div>
            <div style="font-weight: bold; color: #0ea5e9; font-size: 20px;">+${rewards.points}</div>
            <div style="font-size: 14px; color: #666;">Puntos</div>
          </div>
          <div style="animation: fadeInUp 0.5s ease 0.2s both;">
            <div style="font-size: 32px;">💚</div>
            <div style="font-weight: bold; color: #ef4444; font-size: 20px;">${rewards.hearts > 0 ? '+' + rewards.hearts : '0'}</div>
            <div style="font-size: 14px; color: #666;">Corazones</div>
          </div>
          <div style="animation: fadeInUp 0.5s ease 0.3s both;">
            <div style="font-size: 32px;">${streakEmoji || '📅'}</div>
            <div style="font-weight: bold; color: #f59e0b; font-size: 20px;">${stats.current_streak}</div>
            <div style="font-size: 14px; color: #666;">Racha</div>
          </div>
        </div>
        ${streakText ? `<p style="color: #f59e0b; font-weight: 600; margin-top: 15px; animation: fadeInUp 0.5s ease 0.4s both;">${streakText}</p>` : ''}
      </div>
      <div style="margin-top: 30px; display: flex; gap: 10px;">
        <button onclick="window.location.href='dashboard.html'" class="btn" style="flex: 1; background: #6b7280;">Ver Tabla</button>
        <button onclick="this.closest('div[style*=\"position: fixed\"]').remove(); window.location.href='dashboard.html';" class="btn" style="flex: 1; background: #10b981;">Continuar</button>
      </div>
    </div>
    <style>
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes slideUp {
        from { transform: translateY(30px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
      @keyframes bounce {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.1); }
      }
      @keyframes fadeInUp {
        from { transform: translateY(20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
    </style>
  `;
  
  document.body.appendChild(modal);
}

// Run page initializers
if (window.location.pathname.endsWith('dashboard.html')) loadLessons();
if (window.location.pathname.endsWith('lesson.html')) loadLessonPage();

