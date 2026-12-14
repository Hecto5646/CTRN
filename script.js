(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Navegación móvil
  const menuToggle = $('#menuToggle');
  const mainNav = $('.main-nav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const open = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Cerrar navegación' : 'Abrir navegación');
    });
    $$('.main-nav a').forEach(link => link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }));
  }

  // Detalle de cada una de las seis partes del comentario
  const stepDetails = [
    {
      title: '¿Qué texto tengo delante?',
      text: 'Identifica autor, obra y género si el enunciado aporta esa información. No inventes la procedencia ni la fecha si no las conoces.',
      model: '«El fragmento pertenece a la novela [título], de [autor], y se inscribe en la narrativa del siglo XIX».'
    },
    {
      title: '¿De qué trata?',
      text: 'El tema se expresa de forma breve y general. Después resume qué ocurre en el fragmento, sin copiarlo ni contar toda la novela.',
      model: '«El tema principal es [idea central]. En el fragmento, [personaje] se enfrenta a [situación o conflicto]».'
    },
    {
      title: '¿Cómo se organiza?',
      text: 'Puedes dividirlo por cambios de situación, tema, espacio o intervención de personajes. No confundas estructura externa (párrafos) con interna (partes de contenido).',
      model: '«El fragmento puede dividirse en dos partes: primero [contenido] y, a continuación, [contenido]».'
    },
    {
      title: '¿Qué rasgos puedo demostrar?',
      text: 'Elige solo los rasgos que aparecen en el fragmento: vida cotidiana, verosimilitud, crítica social, descripción detallada o influencia del ambiente, entre otros.',
      model: '«Se observa [rasgo] en la expresión “[cita]”, porque [explicación de lo que revela]».'
    },
    {
      title: '¿Cómo está contado?',
      text: 'Distingue quién narra de quién habla. Tercera persona no significa automáticamente omnisciencia: busca pruebas de que el narrador conoce pensamientos o sentimientos.',
      model: '«El narrador está en tercera persona y [describe / conoce el estado interior / presenta los diálogos], lo que permite [efecto]».'
    },
    {
      title: '¿Qué conclusión saco?',
      text: 'Resume las dos o tres pruebas más importantes y clasifica el fragmento con cuidado. Puede ser realista y presentar, además, algunos rasgos naturalistas.',
      model: '«En conclusión, predomina el Realismo por [pruebas], aunque aparecen rasgos naturalistas como [prueba]».'
    }
  ];
  const stepTitle = $('#stepDetailTitle');
  const stepText = $('#stepDetailText');
  const stepModel = $('#stepDetailModel');
  const stepNumber = $('#stepDetailNumber');
  const stepElements = $$('.method-step');
  function selectStep(index) {
    const item = stepDetails[index];
    if (!item) return;
    stepElements.forEach((element, i) => {
      const active = i === index;
      element.classList.toggle('active', active);
      element.setAttribute('aria-current', active ? 'step' : 'false');
    });
    stepTitle.textContent = item.title;
    stepText.textContent = item.text;
    stepModel.textContent = item.model;
    stepNumber.textContent = `${String(index + 1).padStart(2, '0')} / 06`;
  }
  stepElements.forEach(element => {
    const activate = () => selectStep(Number(element.dataset.step));
    element.addEventListener('click', activate);
    element.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        activate();
      }
    });
  });

  // Pestañas de las obras
  const tabs = $$('.example-tab');
  const panels = $$('.example-panel');
  function showExample(name) {
    tabs.forEach(tab => {
      const active = tab.dataset.example === name;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panels.forEach(panel => {
      const active = panel.dataset.panel === name;
      panel.hidden = !active;
      panel.classList.toggle('active', active);
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => showExample(tab.dataset.example));
    tab.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[next].focus();
      showExample(tabs[next].dataset.example);
    });
  });

  // Anotaciones: seleccionar una marca desde el fragmento o desde la explicación
  function activateAnnotation(panel, id) {
    $$('.annotated', panel).forEach(mark => mark.classList.toggle('is-active', mark.dataset.note === id));
    $$('.annotation-item', panel).forEach(item => item.classList.toggle('active', item.dataset.noteTarget === id));
  }
  panels.forEach(panel => {
    $$('.annotated', panel).forEach(mark => {
      mark.setAttribute('role', 'button');
      mark.setAttribute('tabindex', '0');
      const activate = () => activateAnnotation(panel, mark.dataset.note);
      mark.addEventListener('click', activate);
      mark.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activate();
        }
      });
    });
    $$('.annotation-item', panel).forEach(item => item.addEventListener('click', () => activateAnnotation(panel, item.dataset.noteTarget)));

    $$('.mark-toggle', panel).forEach(toggle => {
      toggle.addEventListener('click', () => {
        const type = toggle.dataset.mark;
        const active = toggle.classList.toggle('active');
        toggle.setAttribute('aria-pressed', String(active));
        if (type === 'underline') $('.fragment-paper', panel).classList.toggle('no-underlines', !active);
        if (type === 'circle') $('.fragment-paper', panel).classList.toggle('no-circles', !active);
        if (type === 'arrows') $('.annotation-side', panel).classList.toggle('arrows-off', !active);
      });
    });
    const first = $('.annotated', panel);
    if (first) activateAnnotation(panel, first.dataset.note);
  });

  // Copiar comentario o plantilla
  $$('[data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      const target = document.getElementById(button.dataset.copy);
      if (!target) return;
      const text = target.innerText.trim();
      try {
        await navigator.clipboard.writeText(text);
        const original = button.innerHTML;
        button.classList.add('copied');
        button.textContent = 'Copiado';
        window.setTimeout(() => {
          button.classList.remove('copied');
          button.innerHTML = original;
        }, 1500);
      } catch (error) {
        // Fallback para navegadores sin acceso al portapapeles
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'absolute';
        area.style.left = '-9999px';
        document.body.appendChild(area);
        area.select();
        const copied = document.execCommand('copy');
        area.remove();
        button.textContent = copied ? 'Copiado' : 'Selecciona y copia el texto';
        window.setTimeout(() => { button.textContent = 'Copiar texto'; }, 1700);
      }
    });
  });

  // Cuestionario con corrección inmediata y resultado final
  const quiz = [
    {
      question: '¿Qué debes hacer después de identificar una característica literaria?',
      options: ['Nombrar otra característica sin detenerte.', 'Citar una expresión y explicar qué demuestra.', 'Repetir el resumen del fragmento.'],
      answer: 1,
      explanation: 'La característica debe apoyarse en una prueba del texto. Después explica qué revela esa expresión.'
    },
    {
      question: '¿Cuál es una pista clara de crítica social?',
      options: ['La diferencia entre quienes viven espacios amplios y quienes se hacinan.', 'La aparición de un paisaje bonito.', 'Que un personaje hable en primera persona.'],
      answer: 0,
      explanation: 'La desigualdad en las condiciones de vida muestra una organización social injusta. Así ocurre en la descripción de Vetusta.'
    },
    {
      question: '¿Qué rasgo del fragmento de Los pazos de Ulloa ayuda a explicar la influencia naturalista?',
      options: ['La mención de una fecha.', 'Que Julián sienta malestar ante un paisaje amenazante.', 'La presencia de un título.'],
      answer: 1,
      explanation: 'El paisaje afecta a la experiencia del personaje y anticipa el ambiente violento de los Pazos.'
    },
    {
      question: '¿Qué afirmación sobre el narrador es correcta?',
      options: ['Todo narrador en tercera persona es omnisciente.', 'Un diálogo siempre está narrado en primera persona.', 'Para llamarlo omnisciente hay que comprobar que conoce el interior de los personajes.'],
      answer: 2,
      explanation: 'La tercera persona indica la forma de narrar, pero no basta para demostrar que el narrador conoce todos los pensamientos.'
    },
    {
      question: '¿Cómo conviene clasificar La Regenta para un comentario de 4.º ESO?',
      options: ['Como una obra romántica sin rasgos realistas.', 'Como una novela realista con una fuerte influencia naturalista.', 'Como un texto exclusivamente naturalista en todos sus fragmentos.'],
      answer: 1,
      explanation: 'La novela combina observación y crítica social realistas con una dimensión naturalista relacionada con el espacio y el ambiente.'
    }
  ];
  let quizIndex = 0;
  let quizScore = 0;
  let quizLocked = false;
  const quizQuestion = $('#quizQuestion');
  const quizOptions = $('#quizOptions');
  const quizFeedback = $('#quizFeedback');
  const quizNext = $('#quizNext');
  const quizProgressText = $('#quizProgressText');
  const quizProgressBar = $('#quizProgressBar');
  const quizScoreLabel = $('#quizScore');
  const quizContent = $('#quizContent');
  const quizResult = $('#quizResult');

  function renderQuestion() {
    const item = quiz[quizIndex];
    quizLocked = false;
    quizProgressText.textContent = `Pregunta ${quizIndex + 1} de ${quiz.length}`;
    quizProgressBar.style.width = `${(quizIndex / quiz.length) * 100}%`;
    quizQuestion.textContent = item.question;
    quizOptions.innerHTML = '';
    item.options.forEach((option, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'quiz-option';
      button.dataset.option = String(index);
      button.textContent = option;
      button.addEventListener('click', () => selectAnswer(index));
      quizOptions.appendChild(button);
    });
    quizFeedback.hidden = true;
    quizFeedback.textContent = '';
    quizNext.disabled = true;
    quizNext.innerHTML = quizIndex === quiz.length - 1 ? 'Ver resultado' : 'Siguiente pregunta <span aria-hidden="true">→</span>';
    quizScoreLabel.textContent = `${quizScore} aciertos`;
  }

  function selectAnswer(selected) {
    if (quizLocked) return;
    quizLocked = true;
    const item = quiz[quizIndex];
    const correct = selected === item.answer;
    if (correct) quizScore += 1;
    $$('.quiz-option', quizOptions).forEach((button, index) => {
      button.disabled = true;
      if (index === item.answer) button.classList.add('correct');
      else if (index === selected) button.classList.add('incorrect');
      if (index === selected) button.classList.add('selected');
    });
    quizFeedback.textContent = `${correct ? '¡Correcto! ' : 'No exactamente. '} ${item.explanation}`;
    quizFeedback.hidden = false;
    quizNext.disabled = false;
    quizScoreLabel.textContent = `${quizScore} aciertos`;
  }

  quizNext.addEventListener('click', () => {
    if (!quizLocked) return;
    if (quizIndex < quiz.length - 1) {
      quizIndex += 1;
      renderQuestion();
      return;
    }
    quizContent.hidden = true;
    quizResult.hidden = false;
    quizProgressText.textContent = 'Cuestionario terminado';
    quizProgressBar.style.width = '100%';
    $('#quizResultTitle').textContent = `${quizScore} de ${quiz.length} respuestas correctas`;
    $('#quizResultText').textContent = quizScore === quiz.length
      ? '¡Muy bien! Ya distingues las características y sabes qué pruebas buscar en el fragmento.'
      : 'Repasa las explicaciones de las preguntas y vuelve a intentarlo. Lo importante es justificar cada rasgo con palabras del texto.';
  });

  $('#quizRestart').addEventListener('click', () => {
    quizIndex = 0;
    quizScore = 0;
    quizResult.hidden = true;
    quizContent.hidden = false;
    renderQuestion();
  });
  renderQuestion();
})();
