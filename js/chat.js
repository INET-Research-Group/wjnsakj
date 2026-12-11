/* Talk to the twin.
   Three modes, always labelled honestly in the panel:
   1. Claude (when the page runs as a Claude artifact and the viewer allows it): a real language model, grounded in the knowledge below.
   2. Your own endpoint: set window.BT_CHAT_ENDPOINT to a URL that accepts POST {question, history, knowledge} and returns {text}.
   3. Offline retrieval: no language model. Keyword search over verified facts from the CV. */
window.Chat = (function () {
  'use strict';
  var D = window.BT, el = {}, sample = null, history = [], busy = false, facts = [], opened = false;
  var STOP = 'a an the is are was were be been do does did of in on at to for with and or but her she his he i you me my your about what which who whom how when where why can could would should tell give show any some has have had it its this that there their they them from by as into more most much many please'.split(' ');
  var SYN = { paper: 'publication', papers: 'publication', publications: 'publication', published: 'publication', publish: 'publication', journal: 'publication', manuscript: 'publication', article: 'publication',
    job: 'experience', jobs: 'experience', work: 'experience', works: 'experience', working: 'experience', role: 'experience', roles: 'experience', position: 'experience', career: 'experience', currently: 'now', current: 'now', today: 'now',
    university: 'education', uni: 'education', degree: 'education', study: 'education', studied: 'education', graduate: 'education', graduated: 'education', bsc: 'education', bachelor: 'education', school: 'education', college: 'education', gpa: 'education', grade: 'education', grades: 'education',
    email: 'contact', mail: 'contact', reach: 'contact', hire: 'contact', linkedin: 'contact', github: 'contact', message: 'contact', collaborate: 'collaboration', collaborations: 'collaboration', collab: 'collaboration', together: 'collaboration',
    rl: 'reinforcement', agent: 'reinforcement', agents: 'reinforcement', twins: 'twin', iot: 'network', networks: 'network', mininet: 'network', biology: 'bio', bioinformatics: 'bio', biological: 'bio', biomedical: 'medical', medicine: 'medical', health: 'medical', healthcare: 'medical',
    drug: 'drug', drugs: 'drug', gene: 'metabolic', genes: 'metabolic', metabolism: 'metabolic', como: 'comorl', 'como-rl': 'comorl', skin: 'skintelix', dermatology: 'skintelix', engine: 'maintenance', turbofan: 'maintenance', failure: 'maintenance', predictive: 'maintenance',
    alignment: 'wavefront', wfa: 'wavefront', sequence: 'wavefront', sequences: 'wavefront', llm: 'llm', llms: 'llm', rag: 'llm', langchain: 'llm', agentic: 'llm', gpt: 'llm', chatbot: 'llm',
    skill: 'skills', tools: 'skills', stack: 'skills', technologies: 'skills', tech: 'skills', programming: 'skills', languages: 'language', speak: 'language', arabic: 'language', english: 'language',
    award: 'honour', awards: 'honour', honor: 'honour', honors: 'honour', honours: 'honour', achievement: 'honour', achievements: 'honour', prize: 'honour', competition: 'honour', finalist: 'honour',
    teach: 'teaching', taught: 'teaching', ta: 'teaching', mentor: 'teaching', volunteer: 'volunteering', volunteering: 'volunteering', club: 'clubs', leadership: 'lead', leader: 'lead', coordinator: 'lead', lead: 'lead', team: 'lead',
    safe: 'safety', guardrail: 'safety', guardrails: 'safety', gateway: 'safety', aws: 'cloud', sagemaker: 'cloud', training: 'course', courses: 'course', certificate: 'course', certificates: 'course', certification: 'course',
    interests: 'interest', interested: 'interest', focus: 'interest', research: 'research', eeg: 'neuro', bci: 'neuro', brain: 'neuro', neuroscience: 'neuro', fmri: 'neuro', mamba: 'mamba', gnn: 'graph', graphs: 'graph', twinnet: 'graph',
    hello: 'hi', hey: 'hi', salam: 'hi', name: 'who', yourself: 'who', real: 'who', ai: 'who', phone: 'phone', number: 'phone', whatsapp: 'phone', age: 'private', old: 'private', married: 'private', salary: 'private', address: 'private', live: 'private', religion: 'private' };
  function toks(s) { return s.toLowerCase().replace(/[^a-z0-9\- ]+/g, ' ').split(/\s+/).filter(function (w) { return w && STOP.indexOf(w) < 0; }).map(function (w) { return (SYN[w] || w).replace(/(ing|s)$/, ''); }); }
  function fact(k, a) { facts.push({ k: toks(k), body: toks(a), a: a }); }

  function build() {
    var p = D.profile, pubs = D.pubs;
    fact('who hi twin you basmala introduce', "I'm the digital twin of Basmala Taha, an AI engineer and researcher. I'm a guide built from her CV and public GitHub, not the human herself. Ask me about her research, papers, projects, skills or experience.");
    fact('summary profile overview experience background', p.summary + ' She has experience with LLM-assisted planners, RAG with LangChain and Qdrant, agent-style workflows in n8n and AWS, in Python and PyTorch.');
    fact('education degree gpa', 'She holds a ' + p.education.degree + ' from the ' + p.education.school + ' (' + p.education.when + '). ' + p.education.detail);
    fact('now experience current lead research group', 'Right now she is coordinator and research assistant at the INet Research Group (since July 2026), a project-based research assistant on the autonomous vehicles track at United Arab Emirates University, and a research assistant at MIND Lab.');
    fact('inet lead network twin evaluation harness experience', 'At the INet Research Group she researches digital twin-driven safe exploration for autonomous IoT network optimisation. She designed the lab\'s evaluation harness, which compares RL policies with rule-based and LLM-assisted planners on identical twin-simulated configurations, with calibration against real measurements as the acceptance criterion. She is research track lead and owns experiment tracking, the reporting pipeline and onboarding.');
    fact('uaeu emirates autonomous vehicle multi-agent experience', 'At United Arab Emirates University she works on the autonomous vehicles project: multi-agent reinforcement learning and digital twin modelling for coordinated decision-making and safe testing in simulation.');
    fact('mind lab medical neuro experience', 'At MIND Lab she works on deep learning for medical informatics and computational neuroscience: model development and statistical validation on biomedical datasets including EEG and fMRI.');
    fact('teaching neuromatch', 'She was a teaching assistant for the Neuromatch Academy Deep Learning Course 2026, supporting students in hands-on tutorials and projects with Python and PyTorch. In the CS Club at E-JUST she also mentored the AI track.');
    fact('neuro ibn sina school honour selected', 'In September 2024 she was selected among the top 20 out of 400+ applicants for the Ibn Sina Neurotech School (Arabs in Neuroscience, IBRO sponsored), where she built ML models for EEG-based inner speech classification.');
    fact('honour ifip committee reviewer finalist challenge', 'Honours and service: technical programme committee member (invited reviewer) for IFIP IoT 2026, and finalist in the IEEE IES Generative AI Challenge 2026 with team FaultWhisperers. That finalist work became a peer-reviewed paper at IEEE IRAI 2026 in Melbourne.');
    fact('publication list how many count status', 'She has six manuscripts. Four are peer-reviewed conference papers: IEEE IRAI 2026 (bidirectional Mamba for IIoT anomaly detection), IEEE NILES 2026 (revisiting TwinNet), IEEE 3SCEA 2026 (wavefront alignment) and JAC-ECC 2025 (stacked ensembles). Two are under review: a drug response prediction framework at the Journal of Big Data and COMO-RL at BioData Mining.');
    fact('publication under review journal submitted', 'Two manuscripts are under review, not yet accepted: "' + pubs[0].title + '" at the Journal of Big Data, and "' + pubs[1].title + '" at BioData Mining, which has received first-round reviews.');
    pubs.forEach(function (q) { fact('publication ' + q.short + ' ' + q.topics.join(' ') + ' ' + q.venue, '"' + q.title + '". ' + q.statusText + ', ' + q.venue + ', ' + q.year + '. ' + q.note); });
    D.projects.forEach(function (j) { fact('project ' + j.name + ' ' + j.title + ' ' + j.stack.join(' '), j.name + ' (' + j.year + '): ' + j.method + ' Results: ' + j.results.join(' ')); });
    fact('comorl graduation project metabolic drug reinforcement', 'COMO-RL was her graduation project, graded A+ in both parts. It frames multi-gene metabolic target discovery as reinforcement learning: genome-scale metabolic simulations (FBA/MoMA) are the environment, actions inhibit genes, states are flux-based. Benchmarked against five metaheuristic optimizers, it recovered clinically used anti-inflammatory compounds (ketorolac, ketoprofen, losmapimod) with no pharmacological prior.');
    fact('safety twin violation sla result calibrated', 'Her digital twin for IoT networks was calibrated on 2,617 Mininet measurements across 3 topologies and predicts 86.1% of held-out latencies within ±10%, at the measured noise ceiling of 84.8%. A safety gateway vets each proposed action on the twin before execution and cut SLA violations by 55–63%; in closed loop on Mininet violations fell from 5.5% to 0.8%.');
    fact('reinforcement learning research', 'Reinforcement learning runs through her work: COMO-RL for metabolic target discovery, the twin-guided residual agent TG-RSAC that beat every model-free RL and MPC agent in 10 of 10 seeds, and multi-agent RL for autonomous vehicles at UAEU. She uses Stable-Baselines3 and Gymnasium.');
    fact('llm experience skills', 'Her LLM and agentic AI experience: LangChain, RAG, Qdrant vector retrieval, LLM-assisted planning, n8n workflow automation, and evaluating model quality and safety with held-out and multi-seed protocols and guardrail design. In the INet evaluation harness she compares LLM-assisted planners against RL policies.');
    fact('skills machine deep learning framework', 'Machine learning and deep learning: PyTorch, TensorFlow, Keras, Scikit-learn, XGBoost, LightGBM, Optuna; GNNs, state-space (Mamba) models, CNN and RNN sequence models; fine-tuning pretrained backbones.');
    fact('skills python sql database backend code', 'Programming and backend: Python, JavaScript, C/C++, R, SQL (PostgreSQL, MySQL, SQL Server), MongoDB, Streamlit app deployment, Git and reproducible experiment pipelines. Data tools: NumPy, SciPy, Pandas, Matplotlib, Plotly, Jupyter, Power BI, Tableau, Excel.');
    fact('cloud linux system', 'Cloud and systems: AWS (SageMaker, EC2, S3), Google Cloud BigQuery, Linux, Mininet and NetworkX. She completed the 180-hour DEPI AWS Machine Learning programme.');
    fact('course nti depi', 'Technical training: AWS Machine Learning at DEPI (180 hours, Oct 2024 to May 2025), Machine Learning at NTI (80 hours, Sep 2024) and Data Analysis at NTI (120 hours, Aug to Oct 2024).');
    fact('language', 'She speaks ' + p.languages + '.');
    fact('volunteering clubs robotics life makers extracurricular', 'Outside research: volunteer with Life Makers (2021 to 2025), HR member of the E-JUST Robotics Club (about 30 members, workshops for about 150 participants), and CS Club member who mentored the AI track.');
    fact('interest research area domain', 'Her research interests: ' + D.about.interests.join(', ').toLowerCase() + '. She likes problems where AI research meets a real scientific or engineering system.');
    fact('contact collaboration', 'The best way to reach her is email: ' + p.email + '. She is also on LinkedIn and GitHub (links in the Contact section). She is a good person to contact about research in RL, digital twins and computational biology.');
    fact('bio drug research', 'In computational biology she works on COMO-RL (multi-gene metabolic target discovery), a Mamba-enhanced heterogeneous graph framework for drug response prediction (under review) and score-guided wavefront alignment for sequences (IEEE 3SCEA 2026).');
    fact('phone', "I don't share her phone number here. Please use email: " + p.email + '.');
    fact('private', "That is personal and not something I know. I only hold her professional record.");
  }

  function local(q) {
    if (/[؀-ۿ]/.test(q)) return "I can only search in English in this offline mode. Please ask in English, or email her at " + D.profile.email + '.';
    var t = toks(q); if (!t.length) return 'Ask me about her research, publications, projects, skills or experience.';
    var sc = facts.map(function (f) { var s = 0; t.forEach(function (w) { if (f.k.indexOf(w) >= 0) s += 2; else if (f.body.indexOf(w) >= 0) s += .6; }); return s / Math.sqrt(t.length); });
    var bi = 0; sc.forEach(function (s, i) { if (s > sc[bi]) bi = i; });
    if (sc[bi] < 1.1) return "I don't have that in my verified memory. I only know what is in Basmala's CV and public GitHub, and I won't guess. You can ask her directly at " + D.profile.email + '.';
    var out = facts[bi].a, si = -1; sc.forEach(function (s, i) { if (i !== bi && s >= sc[bi] * .85 && s > 1.8 && (si < 0 || s > sc[si])) si = i; });
    if (si >= 0 && (out + facts[si].a).length < 620) out += ' ' + facts[si].a;
    return out;
  }
  function knowledge() {
    var p = D.profile;
    return JSON.stringify({ profile: { name: p.fullName, role: p.role, summary: p.summary, email: p.email, linkedin: p.linkedin, github: p.github, education: p.education, languages: p.languages },
      now: D.about.now, interests: D.about.interests, domains: D.domains.map(function (d) { return { name: d.name, evidence: d.evidence }; }),
      projects: D.projects.map(function (j) { return { name: j.name, title: j.title, year: j.year, stack: j.stack, problem: j.problem, method: j.method, did: j.did, results: j.results }; }),
      publications: D.pubs.map(function (q) { return { title: q.title, status: q.statusText, venue: q.venue, year: q.year, note: q.note }; }),
      skills: D.skills.map(function (s) { return s.name + ': ' + s.about; }), journey: D.journey.map(function (s) { return [s.when, s.title, s.org, s.body.join(' ')]; }),
      extra: facts.slice(1, 12).map(function (f) { return f.a; }) });
  }
  var RULES = "You are the digital twin of Basmala Taha on her portfolio website: a guide that speaks about her in the third person. Answer ONLY from the JSON knowledge below. If the answer is not in it, say you don't have that in your verified memory and suggest emailing her. Never invent projects, papers, numbers, dates, opinions or personal details. Keep publication status exact: under review is not accepted or published. Do not share a phone number. Reply in the language of the question, in plain text without markdown, in at most 110 words.";

  function add(role, text) { var m = document.createElement('div'); m.className = 'msg ' + role; var b = document.createElement('p'); b.textContent = text; m.appendChild(b); el.log.appendChild(m); el.log.scrollTop = el.log.scrollHeight; return b; }
  function typeOut(node, text, done) {
    if (window.Twin && Twin.reduced) { node.textContent = text; return done(); }
    var i = 0; node.textContent = '';
    (function step() { i = Math.min(text.length, i + 3); node.textContent = text.slice(0, i); el.log.scrollTop = el.log.scrollHeight; if (i < text.length) setTimeout(step, 22); else done(); })();
  }
  function finish(q, a) { history.push({ role: 'user', content: q }, { role: 'assistant', content: a }); if (history.length > 12) history = history.slice(-12); busy = false; el.send.disabled = false; if (window.Twin) Twin.speak(false); document.body.classList.remove('speaking'); }
  function setMode() {
    var m = sample ? 'Claude · grounded in her CV' : window.BT_CHAT_ENDPOINT ? 'live model · grounded in her CV' : 'offline retrieval · no language model';
    el.mode.textContent = m;
    el.foot.textContent = sample ? 'Answers come from Claude, restricted to verified facts from her CV and GitHub. Your question is sent to Claude.' : window.BT_CHAT_ENDPOINT ? 'Answers come from a language model restricted to verified facts from her CV and GitHub.' : 'This mode is a keyword search over verified facts from her CV. It is not a language model and will say so when it has no answer.';
  }
  function ask(q) {
    q = q.trim(); if (!q || busy) return;
    busy = true; el.send.disabled = true; el.sug.hidden = true; add('user', q);
    var node = add('twin', '…'); if (window.Twin) Twin.speak(true); document.body.classList.add('speaking');
    function fallback() { var a = local(q); typeOut(node, a, function () { finish(q, a); }); }
    if (sample) {
      var msgs = [{ role: 'user', content: RULES + '\n\nKNOWLEDGE:\n' + knowledge() + '\n\nReply "ready" if you understand.' }, { role: 'assistant', content: 'ready' }].concat(history, [{ role: 'user', content: q }]);
      sample(msgs, { cache: false, modelTier: 'quick', onText: function (e) { node.textContent = e.text; el.log.scrollTop = el.log.scrollHeight; } })
        .then(function (r) { var a = (r && r.text || '').trim(); if (!a) return fallback(); node.textContent = a; finish(q, a); })
        .catch(function (e) { if (e && e.code === 'not_granted') { sample = null; setMode(); } fallback(); });
    } else if (window.BT_CHAT_ENDPOINT) {
      fetch(window.BT_CHAT_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q, history: history, rules: RULES, knowledge: knowledge() }) })
        .then(function (r) { return r.json(); }).then(function (r) { var a = String(r.text || '').trim(); if (!a) return fallback(); typeOut(node, a, function () { finish(q, a); }); }).catch(fallback);
    } else setTimeout(fallback, 350);
  }
  function init() {
    ['chat', 'chat-log', 'chat-form', 'chat-in', 'chat-send', 'chat-mode', 'chat-foot', 'chat-sug', 'chat-close'].forEach(function (id) { el[id.replace('chat-', '')] = document.getElementById(id); });
    el.input = el['in']; build(); setMode();
    ['What is she working on now?', 'Explain COMO-RL', 'Which papers are peer-reviewed?', 'What did the safety gateway achieve?', 'How can I collaborate with her?'].forEach(function (s) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.addEventListener('click', function () { ask(s); }); el.sug.appendChild(b);
    });
    el.form.addEventListener('submit', function (e) { e.preventDefault(); var v = el.input.value; el.input.value = ''; ask(v); });
    if (window.claude && window.claude.use) window.claude.use('sample').then(function (s) { if (s) { sample = s; setMode(); } }).catch(function () {});
  }
  function open() {
    el.chat.hidden = false; requestAnimationFrame(function () { el.chat.classList.add('on'); });
    if (!opened) { opened = true; add('twin', "Ask me anything about Basmala's research, papers, projects, skills or experience. I answer only from her CV and public GitHub."); }
    setTimeout(function () { el.input.focus(); }, 80);
  }
  function close() { el.chat.classList.remove('on'); setTimeout(function () { el.chat.hidden = true; }, 320); }
  return { init: init, open: open, close: close, local: local, isOpen: function () { return el.chat && !el.chat.hidden && el.chat.classList.contains('on'); } };
})();
