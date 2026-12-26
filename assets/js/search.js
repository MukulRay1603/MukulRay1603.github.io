/* Search with proof: every result is a line that is already on the homepage.
   Type a skill, or paste a job description. Everything runs in the browser; nothing is sent. */
(function () {
  var onHome = !!document.getElementById('projects');
  var SLUG = ['pharmachain', 'irminsul', 'recon', 'nemesis', 'panoramic-vr', 'docpilot', 'empathrag', 'promise-ledger', 'eldervale'];
  /* [label, how people write it, what proves it on the page (when that differs)] */
  var TERMS = [
    ['LangGraph', ['langgraph']], ['LangChain', ['langchain']],
    ['AI agents', ['ai agents', 'agentic', 'multi-agent', 'multi agent', 'agents', 'agent systems', 'agent'], ['multi-agent', 'eight agents', '8 agents', 'route and triage agents', 'agentic research']],
    ['RAG', ['rag', 'retrieval-augmented', 'retrieval augmented', 'retrieval'], ['cited rag', 'regulatory rag', 'cited sources', 'right source in top', 'pinecone rag', 'hybrid search']],
    ['Vector search', ['vector search', 'vector database', 'vector databases', 'vector db', 'embeddings', 'vector store'], ['embeddings', 'pinecone index', 'embedding router']],
    ['Hybrid search and reranking', ['hybrid search', 'reranking', 're-ranking', 'reranker', 'bm25'], ['hybrid search', 'bm25', 're-ranker']],
    ['Pinecone', ['pinecone']], ['FAISS', ['faiss']], ['pgvector', ['pgvector']], ['ChromaDB', ['chromadb', 'chroma']],
    ['LLMs', ['llm', 'llms', 'large language model', 'large language models'], ['llm providers', 'use an llm', 'llama 3.1', 'gemini', 'gpt-oss']],
    ['LLM evaluation', ['evaluation', 'evals', 'eval', 'benchmarking', 'benchmark'], ['every question scored', '130-question benchmark', 'right source in top', 'seeded fights', 'blind set']],
    /* tools with no project line of their own: only ever reported as listed */
    ['Ragas', ['ragas']], ['LLM-as-a-Judge', ['llm-as-a-judge', 'llm as a judge']], ['OpenCV', ['opencv']], ['Captum', ['captum']], ['NLI Guardrails', ['nli guardrails']], ['Hugging Face', ['hugging face', 'huggingface', 'huggingface transformers', 'huggingface spaces']],
    ['Prompt engineering', ['prompt engineering', 'prompting']],
    ['Fine-tuning', ['fine-tuning', 'fine tuning', 'finetuning', 'fine-tune', 'lora', 'qlora', 'peft'], ['qlora']],
    ['Quantization', ['quantization', 'int8', 'model optimization', 'model compression'], ['int8']],
    ['ONNX', ['onnx', 'onnx runtime']],
    ['Inference latency', ['latency', 'inference', 'low-latency', 'performance optimization'], ['inference latency', 'per inference', 'inference per decision', 'p95']],
    ['Reinforcement learning', ['reinforcement learning', 'rl', 'ppo'], ['ppo', 'self-play league', 'reinforcement learning']],
    ['Ray RLlib', ['rllib', 'ray rllib']], ['Unity ML-Agents', ['ml-agents', 'ml agents']], ['Unity Sentis', ['sentis']],
    ['Unity', ['unity'], ['unity boss', 'unity sentis']], ['C#', ['c#']],
    ['XGBoost', ['xgboost', 'gradient boosting'], ['xgboost']], ['Explainability', ['shap', 'explainability', 'interpretability'], ['shap']],
    ['PyTorch', ['pytorch']], ['TensorFlow', ['tensorflow']], ['Scikit-learn', ['scikit-learn', 'sklearn']],
    ['Transformers', ['transformers', 'transformer'], ['transformer-based']],
    ['Generative AI', ['generative ai', 'genai', 'diffusion', 'image generation'], ['stable diffusion', 'generative ai']],
    ['Speech recognition', ['speech', 'whisper', 'voice ai', 'asr'], ['whisper', 'peer-reviewed speech']],
    ['NLP', ['nlp', 'natural language processing', 'question answering'], ['question-answering', 'nlp']],
    ['Computer vision', ['computer vision']], ['Deep learning', ['deep learning']],
    ['Guardrails and AI safety', ['guardrails', 'ai safety', 'responsible ai', 'safety'], ['safety checks run first', 'leak and safety probes', 'nemo guardrails', 'grounding check']],
    ['Prompt-injection defence', ['prompt injection', 'prompt-injection', 'red teaming', 'red-teaming', 'adversarial'], ['prompt-injection', 'planted attacks', 'leak and safety probes']],
    ['Privacy and access control', ['pii', 'privacy', 'rbac', 'access control', 'audit logging', 'audit'], ['role-based access', 'leaves their device', 'rbac']],
    ['Human in the loop', ['human-in-the-loop', 'human in the loop'], ['human-in-the-loop', 'a person approves', 'human approval']],
    ['Python', ['python']], ['SQL', ['sql', 'postgres', 'postgresql', 'mysql'], ['sql']], ['TypeScript', ['typescript', 'javascript'], ['typescript']], ['Three.js', ['three.js', 'threejs', 'webgl'], ['three.js']],
    ['FastAPI and REST APIs', ['fastapi', 'rest api', 'rest apis', 'restful', 'api development', 'apis'], ['fastapi', 'rest api']],
    ['WebRTC', ['webrtc', 'real-time', 'peer to peer'], ['webrtc']], ['Docker', ['docker', 'containers', 'containerization'], ['docker']],
    ['CI/CD', ['ci/cd', 'github actions', 'continuous integration'], ['github actions', 'ci blocks', 'live check rolls back']],
    ['AWS', ['aws', 'ec2', 'amazon web services', 's3'], ['aws ec2']],
    ['Google Cloud', ['gcp', 'google cloud', 'cloud run', 'firestore'], ['cloud run', 'firestore']], ['Gemini', ['gemini']], ['Llama', ['llama'], ['llama 3.1']], ['Groq', ['groq']], ['vLLM', ['vllm']], ['MLflow', ['mlflow']],
    ['Automated testing', ['unit tests', 'unit testing', 'automated tests', 'testing', 'test automation'], ['automated tests', '42 unit']],
    ['Production deployment', ['production', 'deployment', 'deploying', 'mlops', 'llmops'], ['production releases', 'rebuilds daily', 'shipped with docker']],
    ['Working with users and clients', ['client-facing', 'customer-facing', 'stakeholders', 'clients', 'customers', 'forward deployed'], ['client deadline', 'found by real players']],
    ['Leadership', ['leadership', 'mentoring', 'team lead'], ['led shift teams', 'head of operations']],
    ['Published research', ['publications', 'published', 'research papers', 'peer-reviewed'], ['published on ieee', 'peer-reviewed']],
    ["Master's degree", ["master's", 'masters', 'ms in', 'm.s.', 'graduate degree', 'advanced degree'], ['m.s. applied machine learning']],
    ["Bachelor's degree", ["bachelor's", 'bachelors', 'bs in', 'b.s.', 'b.tech'], ['b.tech. ai']],
    /* asked for often, so a pasted job description gets a straight answer */
    ['Kubernetes', ['kubernetes', 'k8s']], ['Azure', ['azure']], ['Java', ['java']], ['Go', ['golang']], ['C++', ['c++']], ['Rust', ['rust']], ['Scala', ['scala']], ['React', ['react', 'next.js']], ['Node.js', ['node.js', 'nodejs']],
    ['Terraform', ['terraform']], ['Spark', ['spark', 'pyspark']], ['Kafka', ['kafka']], ['Airflow', ['airflow']], ['Snowflake', ['snowflake']], ['Databricks', ['databricks']], ['JAX', ['jax']], ['LlamaIndex', ['llamaindex']], ['MCP', ['mcp', 'model context protocol']]
  ];

  var rx = {};
  function has(text, term) { /* whole words, so "rag" never finds "storage" */
    var r = rx[term] || (rx[term] = new RegExp('(^|[^a-z0-9])(' + term.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + ')(?![a-z0-9+#])', 'i'));
    return r.exec(text);
  }
  function starts(text, term) { var i = (' ' + text.toLowerCase()).search(new RegExp('[^a-z0-9]' + term.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'))); return i; }
  function txt(el) { return el.textContent.replace(/\s+/g, ' ').trim(); }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var lines = null, listed = '';
  function index(doc) {
    lines = [];
    function add(src, tab, hash, el, text, w) { if (text) lines.push({ src: src, tab: tab, hash: hash, el: el, text: text, w: w }); }
    function sentences(el, skip) {
      var c = el.cloneNode(true); if (skip) c.querySelectorAll(skip).forEach(function (x) { x.remove(); });
      return txt(c).replace(/([.;])\s+(?=[A-Z\u201c])/g, '$1\n').split('\n');
    }
    doc.querySelectorAll('.stage > .art').forEach(function (p) {
      var id = +p.id.replace('proj-', ''), tab = doc.getElementById('tab-' + id), name = txt(tab.querySelector('.rail-name'));
      function a(el, t, w) { add(name, id, '#' + SLUG[id], el, t, w); }
      p.querySelectorAll('.why p, .hook').forEach(function (el) { sentences(el, 'b:first-child').forEach(function (t) { a(el, t, 5); }); });
      p.querySelectorAll('.art-sub').forEach(function (el) { a(el, txt(el), 4); });
      p.querySelectorAll('.main-stat').forEach(function (el) { a(el, txt(el.querySelector('b')) + ' ' + txt(el.querySelector('span')), 4); });
      p.querySelectorAll('.subs li').forEach(function (el) { var s = el.querySelector('span'), b = el.querySelector('b'); a(el, s && b ? txt(s) + ': ' + txt(b) : txt(el), 3); });
      p.querySelectorAll('details p').forEach(function (el) { a(el, txt(el), 3); });
      p.querySelectorAll('.arch li').forEach(function (el) { a(el, [].filter.call(el.childNodes, function (n) { return !(n.classList && n.classList.contains('lanes')); }).map(function (n) { return n.textContent.replace(/\s+/g, ' ').trim(); }).filter(Boolean).join('. '), 2); });
      p.querySelectorAll('.arch .lanes span').forEach(function (el) { a(el, 'Risk scoring lane: ' + txt(el), 2); });
      p.querySelectorAll('.flow').forEach(function (el) { a(el, 'Built with ' + [].map.call(el.querySelectorAll('span'), txt).join(', '), 1); });
      a(p.querySelector('.art-top'), txt(p.querySelector('.el')), 0);
    });
    var co = doc.querySelector('.xp-co');
    doc.querySelectorAll('#experience .bullets li').forEach(function (el) { add(txt(co), null, '#experience', el, txt(el), 6); });
    doc.querySelectorAll('#education .talent').forEach(function (el) { add('Education & leadership', null, '#education', el, txt(el.querySelector('h3')) + '. ' + txt(el.querySelector('p')), 2); });
    listed = [].map.call(doc.querySelectorAll('#skills .talent p'), txt).join(', ');
  }

  /* the entry a word belongs to; the longest spelling wins, so "Unity ML-Agents" is not just "Unity" */
  function entry(q) {
    var best = null, n = 0;
    TERMS.forEach(function (t) { t[1].concat(t[0].toLowerCase()).forEach(function (a) { if (a.length > n && has(q, a)) { best = t; n = a.length; } }); });
    return best;
  }
  function proof(terms, max) { /* best line for each project or job */
    var by = {}, out = [];
    lines.forEach(function (l) {
      var i, m = null; for (i = 0; i < terms.length && !m; i++) m = has(l.text, terms[i]);
      if (!m) return;
      var s = l.w - i * 0.5 - (l.text.length > 190 ? 2 : 0), o = by[l.src];
      if (!o) out.push(o = by[l.src] = { s: -99 });
      if (s > o.s) { o.s = s; o.l = l; o.at = m.index + m[1].length; o.len = m[2].length; }
    });
    return out.sort(function (a, b) { return b.s - a.s; }).slice(0, max || 6);
  }
  function mark(r) {
    var t = r.l.text, a = r.at, b = a + r.len, from = a > 110 ? t.lastIndexOf(' ', a - 60) + 1 : 0;
    return (from ? '\u2026' : '') + esc(t.slice(from, a)) + '<mark>' + esc(t.slice(a, b)) + '</mark>' + esc(t.slice(b));
  }
  function visit(l) {
    return function () {
      if (!onHome) { location.href = 'index.html' + l.hash; return; }
      if (l.tab !== null && window.openProject) window.openProject(l.tab);
      for (var d = l.el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
      requestAnimationFrame(function () {
        l.el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        l.el.classList.remove('found'); void l.el.offsetWidth; l.el.classList.add('found');
        setTimeout(function () { l.el.classList.remove('found'); }, 2600);
      });
    };
  }

  function skill(q) {
    var t = entry(q), terms = [q].concat(t ? t[2] || t[1] : []), res = proof(terms);
    if (!res.length && q.length > 2) { /* still typing: match the start of a word */
      lines.forEach(function (l) { var i = starts(l.text, q.toLowerCase()); if (i > -1 && res.length < 6 && !res.some(function (r) { return r.l.src === l.src; })) res.push({ l: l, at: i, len: q.length }); });
    }
    var out = res.map(function (r) { return { g: 'Where I used it', t: r.l.src, d: mark(r), run: visit(r.l) }; });
    if (!out.length && t && t[1].concat(t[0]).some(function (a) { return has(listed, a); }))
      out.push({ g: 'Listed in skills', t: t[0], d: 'In my skills list. No project on this page shows it yet.', run: visit({ tab: null, hash: '#skills', el: document.querySelector('#skills .talents') || document.body }) });
    return out;
  }
  function job(text) {
    var shown = [], only = [], none = [];
    TERMS.forEach(function (t) {
      if (!t[1].some(function (a) { return has(text, a); })) return;
      var r = proof(t[2] || t[1], 1)[0];
      if (r) shown.push({ t: t[0], r: r });
      else (t[1].concat(t[0]).some(function (a) { return has(listed, a); }) ? only : none).push(t[0]);
    });
    var out = shown.map(function (x) { return { g: 'Shown in my work (' + shown.length + ')', t: x.t, hint: x.r.l.src, d: mark(x.r), run: visit(x.r.l) }; });
    if (only.length) out.push({ g: 'Listed in skills, no project here yet (' + only.length + ')', t: only.join(', '), run: function () { location.href = (onHome ? '' : 'index.html') + '#skills'; } });
    if (none.length) out.push({ g: 'Not on this page (' + none.length + ')', t: none.join(', '), hint: 'ask me', run: function () { location.href = (onHome ? '' : 'index.html') + '#contact'; } });
    return out;
  }

  window.mrFind = {
    isJob: function (q) { return q.length > 90 || q.split(/\s+/).length > 12; },
    /* null while the homepage text is still loading (journal page) */
    find: function (q) { if (!lines) return null; return this.isJob(q) ? job(q) : q.length > 1 ? skill(q) : []; },
    load: function (done) {
      if (lines) return;
      if (onHome) { index(document); return; }
      fetch('index.html').then(function (r) { return r.text(); }).then(function (h) { index(new DOMParser().parseFromString(h, 'text/html')); done(); }).catch(function () { lines = []; done(); });
    }
  };

  if (!onHome) return;
  /* links such as index.html#recon open that project */
  function fromHash() {
    var i = SLUG.indexOf(location.hash.slice(1)); if (i < 0 || !window.openProject) return;
    window.openProject(i); document.getElementById('projects').scrollIntoView();
  }
  addEventListener('hashchange', fromHash);
  document.addEventListener('DOMContentLoaded', function () {
    fromHash(); index(document);
    /* a skill that a project proves becomes a button that shows the proof */
    var any = false;
    document.querySelectorAll('#skills .talent p').forEach(function (p) {
      var parts = txt(p).split(', '); p.textContent = '';
      parts.forEach(function (s, i) {
        if (i) p.appendChild(document.createTextNode(', '));
        var t = entry(s);
        if (t && proof(t[2] || t[1], 1).length) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'sk'; b.dataset.q = s; b.textContent = s; p.appendChild(b); any = true;
        } else p.appendChild(document.createTextNode(s));
      });
    });
    var n = document.getElementById('skillsNote'); if (n && any) n.hidden = false;
  });
})();
