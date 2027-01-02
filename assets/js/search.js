/* Search with proof: every result is a line that is already on the homepage.
   Type a skill, or paste a job description. Everything runs in the browser; nothing is sent. */
(function () {
  var onHome = !!document.getElementById('projects');
  var SLUG = ['pharmachain', 'irminsul', 'recon', 'nemesis', 'panoramic-vr', 'docpilot', 'empathrag', 'promise-ledger', 'eldervale', 'witness', 'roboticparry', 'emotion-npcs'];
  /* [label, how people write it, what proves it on the page (when that differs), options]
     options: j = stricter spellings for a pasted job description, x = pattern used there instead, rel = lines that are related but do not name it */
  var TERMS = [
    ['LangGraph', ['langgraph']], ['LangChain', ['langchain']],
    ['AI agents', ['ai agents', 'llm agents', 'ai agent', 'agentic', 'agentic ai', 'multi-agent', 'multi-agent systems', 'agent systems', 'autonomous agents', 'agent orchestration', 'agent frameworks', 'agents', 'agent'], ['multi-agent', 'eight agents', '8 agents', 'route and triage agents', 'agentic research'],
      { j: ['ai agents', 'llm agents', 'ai agent', 'agentic', 'multi-agent', 'agent systems', 'autonomous agents', 'agent orchestration', 'agent frameworks', 'agent workflows'] }],
    ['RAG', ['rag', 'retrieval-augmented generation', 'retrieval-augmented', 'retrieval'], ['cited rag', 'regulatory rag', 'cited sources', 'pinecone rag', 'hybrid search'],
      { j: ['rag', 'retrieval-augmented generation', 'retrieval-augmented', 'retrieval systems', 'retrieval pipelines', 'llm retrieval'] }],
    ['Vector search', ['vector search', 'vector database', 'vector db', 'vector store', 'embeddings', 'embedding', 'semantic search'], ['embeddings', 'pinecone index', 'embedding router']],
    ['Hybrid search and reranking', ['hybrid search', 'reranking', 'reranker', 'bm25'], ['hybrid search', 'bm25', 're-ranker']],
    ['Pinecone', ['pinecone']], ['FAISS', ['faiss']], ['pgvector', ['pgvector']], ['ChromaDB', ['chromadb', 'chroma']],
    ['LLMs', ['llm', 'llms', 'large language model', 'large language models'], ['llm providers', 'use an llm', 'llama 3.1', 'gemini', 'gpt-oss', 'local llm']],
    ['Local LLMs', ['local llm', 'local llms', 'local language model', 'on-device llm'], ['local llm', 'local ollama', 'language model that runs on the pc', 'runs on the player\'s own pc']], ['llama.cpp', ['llama.cpp', 'llama cpp']], ['Qwen', ['qwen'], ['qwen3.5']], ['Ollama', ['ollama']],
    ['Robotics', ['robotics', 'robot', 'robot arm', 'robot learning', 'manipulation'], ['robot arm']], ['MuJoCo', ['mujoco'], ['mujoco']],
    ['NPC and game AI', ['npc', 'npcs', 'npc ai', 'game ai'], ['npc ai', 'unity boss']], ['Game development', ['game development', 'game dev', 'game developer', 'gamedev', 'gameplay'], ['game dev', 'unity boss'], { j: ['game development', 'game developer'] }],
    ['LLM evaluation', ['llm evaluation', 'rag evaluation', 'model evaluation', 'evaluation', 'evals', 'eval', 'benchmarking', 'benchmark'], ['every question scored', '130-question benchmark', 'right source in top'],
      { j: ['llm evaluation', 'rag evaluation', 'model evaluation', 'evals', 'eval', 'evaluation frameworks', 'evaluation pipelines', 'offline evaluation', 'llm benchmarking'] }],
    ['Ragas', ['ragas']], ['LLM-as-a-Judge', ['llm-as-a-judge', 'llm judge']], ['OpenCV', ['opencv']], ['Captum', ['captum']], ['NLI Guardrails', ['nli guardrails', 'nli']],
    ['Hugging Face', ['hugging face', 'huggingface', 'huggingface transformers', 'huggingface spaces']],
    ['Prompt engineering', ['prompt engineering', 'prompting', 'prompt design']],
    ['Fine-tuning', ['fine-tuning', 'fine-tuned', 'fine-tune', 'lora', 'qlora', 'peft', 'peft / lora / qlora'], ['qlora']],
    ['Quantization', ['quantization', 'quantisation', 'int8', 'model optimization', 'model compression'], ['int8']],
    ['ONNX', ['onnx', 'onnx runtime']],
    ['Inference latency', ['inference latency', 'latency', 'model inference', 'inference', 'low-latency'], ['inference latency', 'per inference', 'inference per decision', 'p95'],
      { j: ['inference latency', 'model inference', 'llm inference', 'inference optimization', 'inference serving', 'low-latency', 'latency'] }],
    ['Reinforcement learning', ['reinforcement learning', 'deep reinforcement learning', 'rl', 'ppo'], ['ppo', 'self-play league', 'reinforcement learning']],
    ['Ray RLlib', ['rllib', 'ray rllib']], ['Unity ML-Agents', ['ml-agents', 'unity ml-agents']], ['Unity Sentis', ['sentis', 'unity sentis']],
    ['Unity 2022.3 LTS', ['unity 2022.3 lts'], ['unity boss', 'unity sentis']], ['Unity', ['unity', 'unity3d'], ['unity boss', 'unity sentis', 'unity 6'], { x: /\bUnity\b/ }], ['C#', ['c#', 'csharp', 'c# scripting']],
    ['XGBoost', ['xgboost', 'gradient boosting'], ['xgboost']], ['SHAP and explainability', ['shap', 'explainability', 'interpretability', 'explainable ai'], ['shap']],
    ['PyTorch', ['pytorch']], ['TensorFlow', ['tensorflow']], ['Scikit-learn', ['scikit-learn', 'sklearn']], ['NumPy', ['numpy']], ['Pandas', ['pandas'], null, { x: /\b(?:Pandas\b|pandas\b(?=\s*[,;)]))/ }], ['CUDA', ['cuda']], ['Pydantic', ['pydantic']], ['Supabase', ['supabase']],
    ['Transformers', ['transformers', 'transformer'], ['transformer-based']],
    ['Generative AI', ['generative ai', 'genai', 'gen ai', 'diffusion', 'stable diffusion', 'image generation'], ['stable diffusion', 'generative ai']],
    ['Whisper', ['whisper']], ['Speech recognition', ['speech recognition', 'speech-to-text', 'speech', 'voice ai', 'asr'], ['whisper', 'by typing or by voice'], { j: ['speech recognition', 'speech-to-text', 'voice ai', 'asr'] }],
    ['NLP', ['nlp', 'natural language processing', 'question answering'], ['question-answering', 'nlp']],
    ['Computer vision', ['computer vision'], ['computer vision', 'face models']], ['Deep learning', ['deep learning']],
    ['Guardrails and AI safety', ['guardrails', 'guardrail', 'ai safety', 'llm safety', 'responsible ai', 'safety'], ['safety checks run first', 'leak and safety probes', 'grounding check'],
      { j: ['guardrails', 'guardrail', 'ai safety', 'llm safety', 'responsible ai'] }],
    ['Prompt-injection defence', ['prompt injection', 'red teaming', 'adversarial testing', 'adversarial'], ['prompt-injection', 'planted attacks', 'leak and safety probes'], { j: ['prompt injection', 'red teaming', 'adversarial testing'] }],
    ['PII redaction', ['pii', 'pii redaction', 'pii detection']],
    ['Access control', ['rbac', 'access control', 'role-based access control', 'role-based access'], ['role-based access', 'rbac']],
    ['Audit logging', ['audit logging', 'audit logs', 'audit log', 'audit'], ['audit logging', 'audit log'], { j: ['audit logging', 'audit logs', 'audit log'] }],
    ['Privacy', ['privacy', 'data privacy'], ['leaves their device', 'pii'], { j: ['data privacy', 'privacy-preserving', 'user privacy'] }],
    ['Human in the loop', ['human-in-the-loop'], ['human-in-the-loop', 'a person approves', 'human approval']],
    ['Python', ['python']], ['SQL', ['sql']], ['PostgreSQL', ['postgresql', 'postgres'], null, { rel: ['pgvector'] }], ['MySQL', ['mysql']], ['TypeScript', ['typescript']], ['JavaScript', ['javascript', 'js'], null, { rel: ['typescript', 'three.js'] }], ['Three.js', ['three.js', 'threejs', 'webgl'], ['three.js']],
    ['FastAPI', ['fastapi']], ['REST APIs', ['rest api', 'restful', 'restful api', 'api development', 'apis', 'api design'], ['rest api', 'fastapi'], { j: ['rest api', 'restful', 'restful api', 'api development', 'api design'] }],
    ['WebRTC', ['webrtc', 'peer to peer', 'real-time'], ['webrtc'], { j: ['webrtc', 'peer to peer'] }], ['Docker', ['docker', 'containers', 'containerization', 'containerized'], ['docker'], { j: ['docker', 'containerization', 'containerized', 'containerised'] }],
    ['GitHub Actions', ['github actions'], null, { rel: ['ci/cd', 'ci blocks'] }],
    ['CI/CD', ['ci/cd', 'continuous integration', 'continuous delivery', 'github actions ci/cd'], ['ci/cd', 'ci blocks', 'rolls back on its own']],
    ['AWS', ['aws', 'ec2', 'amazon web services', 'amazon ec2', 'aws (ec2/s3)'], ['aws ec2']], ['Amazon S3', ['s3', 'amazon s3', 'aws s3'], null, { rel: ['aws ec2'] }],
    ['Google Cloud', ['gcp', 'google cloud', 'google cloud platform', 'cloud run', 'firestore'], ['cloud run', 'firestore']], ['Gemini', ['gemini']], ['Llama', ['llama'], ['llama 3.1']], ['Groq', ['groq']], ['vLLM', ['vllm']], ['MLflow', ['mlflow']],
    ['Automated testing', ['unit tests', 'unit testing', 'automated tests', 'automated testing', 'test automation', 'testing'], ['automated tests', '42 unit'], { j: ['unit tests', 'unit testing', 'automated tests', 'automated testing', 'test automation'] }],
    ['A/B testing', ['a/b testing', 'a/b tests', 'ab testing']],
    ['Production deployment', ['production deployment', 'production', 'deployment', 'deployed', 'deploying', 'deploy', 'mlops', 'llmops'], ['production releases', 'data is checked daily', 'shipped with docker', 'llmops'],
      { j: ['production deployment', 'model deployment', 'in production', 'to production', 'into production', 'production systems', 'production ai', 'production ml', 'mlops', 'llmops'] }],
    ['Working with users and clients', ['client-facing', 'customer-facing', 'stakeholder', 'client', 'customer', 'forward deployed', 'forward deployed engineer'], ['client deadline', 'found by real players'],
      { j: ['client-facing', 'customer-facing', 'forward deployed', 'with customers', 'with clients', 'with stakeholders', 'customer deployments', 'customer engineering'] }],
    ['Leadership', ['leadership', 'mentoring', 'team lead', 'leading teams'], ['led shift teams', 'head of operations']],
    ['Published research', ['publications', 'publication', 'published', 'published research', 'research papers', 'research paper', 'paper', 'peer-reviewed', 'ieee'], ['published on ieee', 'ieee'], { j: ['publications', 'published research', 'research papers', 'peer-reviewed'] }],
    ["Master's degree", ["master's", 'masters', "master's degree", 'ms in', 'm.s.', 'graduate degree', 'advanced degree'], ['m.s. applied machine learning'], { j: ["master's", 'masters', "master's degree", 'ms in', 'm.s.', 'graduate degree', 'advanced degree', 'ms/phd'] }],
    ["Bachelor's degree", ["bachelor's", 'bachelors', "bachelor's degree", 'bs in', 'b.s.', 'b.tech', 'bs/ms'], ['b.tech. ai']],
    /* asked for often, so a pasted job description gets a straight answer */
    ['PhD', ['phd', 'ph.d.', 'doctorate']], ['Kubernetes', ['kubernetes', 'k8s']], ['Azure', ['azure']], ['Java', ['java']], ['C++', ['c++']], ['Kotlin', ['kotlin']], ['Swift', ['swift'], null, { x: /\bSwift(?:UI)?\b/ }],
    ['Go', ['golang', 'go'], null, { x: /\b[Gg]olang\b|[,/(]\s*Go\b(?!\s+[a-z])|\bGo\b(?=\s*[,/)]|\s+(?:or|and)\s+[A-Z])/ }],
    ['Rust', ['rust'], null, { x: /\bRust\b(?! [Bb]elt)/ }], ['Scala', ['scala'], null, { x: /\bScala\b/ }], ['Ruby', ['ruby', 'ruby on rails'], null, { x: /\bRuby\b/ }], ['PHP', ['php']],
    ['R', ['r'], null, { x: /(?:[,/(]\s*|\b(?:in|or|and|using|with) )R(?=\s*[,/).;]|\s+(?:or|and)\b)/ }],
    ['React', ['react', 'react.js', 'reactjs', 'react native', 'next.js'], null, { x: /\bNext\.js\b|\bReact(?:\.js|JS)?\b(?!\s+(?:quickly|to|calmly|promptly|fast|well|under|and respond))/ }], ['Angular', ['angular']], ['Vue', ['vue', 'vue.js']], ['Node.js', ['node.js', 'nodejs', 'node']],
    ['Django', ['django']], ['Flask', ['flask'], null, { x: /\bFlask\b/ }], ['Spring Boot', ['spring boot']], ['gRPC', ['grpc']], ['GraphQL', ['graphql']], ['MongoDB', ['mongodb']], ['Redis', ['redis']], ['DynamoDB', ['dynamodb']], ['AWS Lambda', ['aws lambda', 'lambda']], ['SageMaker', ['sagemaker']], ['Bedrock', ['bedrock', 'amazon bedrock']], ['Vertex AI', ['vertex ai']],
    ['Linux', ['linux']], ['Terraform', ['terraform']], ['Helm', ['helm'], null, { x: /\bHelm\b/ }], ['Prometheus', ['prometheus']], ['Grafana', ['grafana']], ['Datadog', ['datadog']], ['OpenTelemetry', ['opentelemetry']],
    ['Spark', ['spark', 'pyspark', 'apache spark'], null, { x: /\bPySpark\b|\bSpark\b(?! plug)/ }], ['Kafka', ['kafka']], ['Airflow', ['airflow']], ['dbt', ['dbt']], ['BigQuery', ['bigquery']], ['Snowflake', ['snowflake']], ['Databricks', ['databricks']], ['Kubeflow', ['kubeflow']], ['Ray', ['ray', 'ray serve'], ['ray rllib'], { x: /\bRay\b(?=\s*[,/)]|\s+(?:Serve|Train|or|and)\b)/ }],
    ['JAX', ['jax']], ['Keras', ['keras']], ['DeepSpeed', ['deepspeed']], ['TensorRT', ['tensorrt']], ['Triton', ['triton']], ['LlamaIndex', ['llamaindex']], ['CrewAI', ['crewai']], ['AutoGen', ['autogen']], ['LangSmith', ['langsmith']], ['Langfuse', ['langfuse']], ['Weights & Biases', ['weights & biases', 'wandb']], ['Weaviate', ['weaviate']], ['Qdrant', ['qdrant']], ['Milvus', ['milvus']], ['Elasticsearch', ['elasticsearch', 'opensearch']],
    ['OpenAI API', ['openai', 'openai api']], ['Anthropic / Claude', ['anthropic', 'claude']], ['MCP', ['mcp', 'model context protocol']], ['HIPAA', ['hipaa']], ['SOC 2', ['soc 2', 'soc2']],
    ['Tableau', ['tableau']], ['Power BI', ['power bi']], ['Time series and forecasting', ['time series', 'forecasting']], ['Causal inference', ['causal inference']], ['Statistics', ['statistics', 'statistical modeling']], ['Recommender systems', ['recommender systems', 'recommendation systems']], ['Robotics', ['robotics', 'ros']]
  ];

  var rx = {}, PLURAL = /(agent|embedding|database|store|db|guardrail|deployment|client|customer|stakeholder|container|transformer|eval|api|model|index|injection|paper|loop)$/;
  /* whole words, so "rag" never finds "storage" and "react" never finds "reacts"; "multi agent", "multi-agent" and "multiagent" are one spelling */
  function src(term) {
    return term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[ \-/]+/g, function (m) { return /\//.test(m) ? '\\s*/?\\s*' : '[\\s-]?'; }).replace(/'/g, "['\u2019]?");
  }
  function rule(term) { return rx[term] || (rx[term] = new RegExp('(^|[^a-z0-9])(' + src(term) + (PLURAL.test(term) ? 's?' : '') + ')(?![a-z0-9+#])', 'i')); }
  function has(text, term) { return rule(term.toLowerCase()).exec(text); }
  function starts(text, term) { return (' ' + text.toLowerCase()).search(new RegExp('[^a-z0-9]' + src(term))); }
  function txt(el) { return el.textContent.replace(/\s+/g, ' ').trim(); }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var lines = null, listed = '', items = [];
  function index(doc) {
    lines = [];
    /* soft lines can be found, but never count as proof of a skill */
    function add(src, tab, hash, el, text, w, soft, edu) { if (el && text) lines.push({ src: src, tab: tab, hash: hash, el: el, text: text, w: w, soft: !!soft, edu: !!edu }); }
    function soft(src, hash, el, text) { if (el) add(src, null, hash, el, text || txt(el), 1, true); }
    function sentences(el, skip) {
      var c = el.cloneNode(true); if (skip) c.querySelectorAll(skip).forEach(function (x) { x.remove(); });
      return txt(c).replace(/([.;])\s+(?=[A-Z\u201c])/g, '$1\n').split('\n');
    }
    doc.querySelectorAll('.stage > .art').forEach(function (p) {
      var id = +p.id.replace('proj-', ''), tab = doc.getElementById('tab-' + id), name = txt(tab.querySelector('.rail-name'));
      function a(el, t, w) { add(name, id, '#' + SLUG[id], el, t, w); }
      p.querySelectorAll('.why p').forEach(function (el) { sentences(el, 'b:first-child').forEach(function (t) { a(el, t, 5); }); });
      p.querySelectorAll('.art-sub').forEach(function (el) { a(el, txt(el), 4); });
      p.querySelectorAll('.main-stat').forEach(function (el) { a(el, txt(el.querySelector('b')) + ' ' + txt(el.querySelector('span')), 4); });
      p.querySelectorAll('.subs li').forEach(function (el) { var s = el.querySelector('span'), b = el.querySelector('b'); a(el, s && b ? txt(s) + ': ' + txt(b) : txt(el), 3); });
      p.querySelectorAll('details p:not(.flow)').forEach(function (el) { if (!el.closest('.why')) sentences(el).forEach(function (t) { if (!/re-implementation/.test(t)) a(el, t, 3); }); });
      p.querySelectorAll('.arch li').forEach(function (el) { a(el, [].filter.call(el.childNodes, function (n) { return !(n.classList && n.classList.contains('lanes')); }).map(function (n) { return n.textContent.replace(/\s+/g, ' ').trim(); }).filter(Boolean).join('. ').replace(/:$/, ''), 3.5); });
      p.querySelectorAll('.arch .lanes span').forEach(function (el) { a(el, 'Risk scoring lane: ' + txt(el), 2); });
      p.querySelectorAll('.flow').forEach(function (el) { a(el, 'Built with ' + [].map.call(el.querySelectorAll('span'), txt).join(', '), 1); });
      a(p.querySelector('.art-top'), txt(p.querySelector('.el')), 0);
      p.querySelectorAll('.art-rank').forEach(function (el) { add(name, id, '#' + SLUG[id], el, txt(el), 5, true); });
      add(name, id, '#' + SLUG[id], p.querySelector('.art-top'), name + '. ' + txt(tab.querySelector('.rail-sub')), 1, true);
    });
    var co = doc.querySelector('.xp-co');
    add(txt(co), null, '#experience', co, txt(doc.querySelector('.xp-role')) + ', ' + txt(co) + '. ' + [].map.call(doc.querySelectorAll('.xp-meta span'), txt).join(', '), 9, true);
    doc.querySelectorAll('#experience .bullets li').forEach(function (el) { add(txt(co), null, '#experience', el, txt(el), 6); });
    doc.querySelectorAll('#education .talent').forEach(function (el) { add('Education & leadership', null, '#education', el, txt(el.querySelector('h3')) + '. ' + txt(el.querySelector('p')), -9, false, /^(M\.S|B\.Tech|Cert)/.test(txt(el.querySelector('h3')))); });
    soft('About me', '#top', doc.querySelector('.hero .role')); sentences(doc.querySelector('.hero .lede')).forEach(function (t) { soft('About me', '#top', doc.querySelector('.hero .lede'), t); });
    doc.querySelectorAll('.proof li').forEach(function (el) { soft('Highlights', '#highlights', el, txt(el.querySelector('b')) + ': ' + txt(el.querySelector('span'))); });
    doc.querySelectorAll('#beyond .hobby').forEach(function (el) { var h = el.querySelector('h3'); soft('Beyond code', '#beyond', h, h.firstChild.textContent.trim() + '. ' + txt(el.querySelector('p'))); });
    doc.querySelectorAll('.contact-lede').forEach(function (el) { sentences(el).forEach(function (t) { soft('Contact', '#contact', el, t); }); });
    items = [].concat.apply([], [].map.call(doc.querySelectorAll('#skills .talent p'), function (p) { return txt(p).split(', '); }));
    listed = items.join(', ');
    items.forEach(function (s) { if (!pick(s).length) TERMS.push([s, [s.toLowerCase()]]); }); /* a skill added to the page later is still recognised */
  }

  /* the skills named in a text. The longest spelling wins, so "Unity ML-Agents" is not also "Unity" */
  function pick(text, strict) {
    var hits = [];
    TERMS.forEach(function (t) {
      var o = t[3] || {};
      if (strict && o.x) { var m = o.x.exec(text); if (m) hits.push({ t: t, a: m.index, b: m.index + m[0].length }); return; }
      (strict && o.j || t[1].concat(t[0].toLowerCase())).forEach(function (a) {
        var r = new RegExp(rule(a).source, 'gi'), m;
        while ((m = r.exec(text))) { hits.push({ t: t, a: m.index + m[1].length, b: m.index + m[0].length }); r.lastIndex = m.index + m[1].length + 1; }
      });
    });
    return hits.filter(function (h) { return !hits.some(function (k) { return k.t !== h.t && k.a <= h.a && k.b >= h.b && k.b - k.a > h.b - h.a; }); })
      .sort(function (x, y) { return x.a - y.a; }).map(function (h) { return h.t; }).filter(function (t, i, all) { return all.indexOf(t) === i; });
  }
  function inSkills(t) { return t[1].concat(t[0]).some(function (a) { return has(listed, a); }); }
  function proof(terms, max, any) { /* best line for each project or job */
    var by = {}, out = [];
    lines.forEach(function (l) {
      if (l.soft && !any) return;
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
      if (!onHome) { try { sessionStorage.setItem('mr-find', l.text); } catch (e) {} location.href = 'index.html' + l.hash; return; }
      var st = document.querySelector('.stage');
      if (l.tab !== null && window.openProject) {
        window.openProject(l.tab); /* on phones go straight to the card, not past every card on the way */
        st.scrollTo({ left: document.getElementById('proj-' + l.tab).offsetLeft - st.firstElementChild.offsetLeft, behavior: 'instant' });
      }
      var hobby = l.el.closest('.hobby'); if (hobby) hobby.click(); /* turns the carousel to that card */
      st.classList.add('jump'); /* the details open at once, so the line is already in its place */
      for (var d = l.el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
      if (window.fitStage) { st.style.transition = 'none'; window.fitStage(); }
      void l.el.offsetHeight;
      requestAnimationFrame(function () {
        l.el.tabIndex = -1; l.el.focus({ preventScroll: true });
        l.el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        var io = new IntersectionObserver(function (e) {
          if (!e[0].isIntersecting) return;
          io.disconnect(); st.style.transition = ''; st.classList.remove('jump'); l.el.classList.add('found'); setTimeout(function () { l.el.classList.remove('found'); }, 2600);
        }, { threshold: 0.6 });
        l.el.classList.remove('found'); io.observe(l.el);
      });
    };
  }

  function row(g) { return function (r) { return { g: r.l.edu ? g.replace('Where I used it', 'Studied') : g, t: r.l.src, d: mark(r), run: visit(r.l) }; }; }
  /* on phones a listed skill is found word by word, not just by its section */
  function toSkill(test) {
    return function () {
      var c = onHome && matchMedia('(max-width: 700px)').matches ? [].filter.call(document.querySelectorAll('#skills .chip'), function (x) { return test(x.textContent); }) : [];
      if (!c.length) { go('#skills')(); return; }
      var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(function () { c[0].scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }, 60);
      setTimeout(function () { c.forEach(function (x) { x.style.animation = ''; x.classList.add('found'); }); }, calm ? 80 : 700);
      setTimeout(function () { c.forEach(function (x) { x.style.animation = 'none'; x.classList.remove('found'); }); }, 3400);
    };
  }
  function named(ts) { return function (s) { return ts.some(function (t) { return t[1].concat(t[0]).some(function (a) { return has(s, a); }); }); }; }
  function go(hash) { return function () { location.href = (onHome ? '' : 'index.html') + hash; }; }
  var LISTED = 'In my skills list. No project on this page shows it yet.';

  /* one skill that this search knows */
  function known(t, say) {
    var o = t[3] || {}, say2 = say ? say + ': ' : '', out = proof(t[2] || t[1]).map(row(say2 + 'Where I used it'));
    if (!out.length && inSkills(t)) out.push({ g: say2 + 'Listed in skills', t: t[0], d: LISTED, run: toSkill(named([t])) });
    if (!out.length) out.push({ g: say2 + 'Not on this page', t: t[0], hint: 'ask me', d: 'Nothing here shows it.', run: go('#contact') });
    if (o.rel) out = out.concat(proof(o.rel, 2).map(row('Related work')));
    return out;
  }
  /* anything else: the page's own words */
  function words(q) {
    var out = proof([q], 6, true);
    if (!out.length) {
      var item = items.filter(function (s) { return has(s, q); })[0];
      if (item) return [{ g: 'Listed in skills', t: item, d: LISTED, run: toSkill(function (s) { return s === item; }) }];
    }
    if (!out.length && q.length > 2) lines.forEach(function (l) { /* still typing: the start of a word */
      var i = starts(l.text, q.toLowerCase());
      if (i > -1 && out.length < 6 && !out.some(function (r) { return r.l.src === l.src; })) out.push({ l: l, at: i, len: q.length });
    });
    return out.map(row('Mentioned on this page'));
  }
  function far(a, b) { /* letters to change, with swapped neighbours counted once */
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) { d[i] = [i]; for (j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : 99) : j; }
    return d[a.length][b.length];
  }
  function nearest(q) {
    var best = null, n = q.length > 7 ? 3 : 2; q = q.toLowerCase(); if (q.length < 6) return null;
    TERMS.forEach(function (t) { t[1].forEach(function (a) { if (a.length > 4 && a[0] === q[0]) { var d = far(q, a); if (d < n) { n = d; best = t; } } }); });
    return best;
  }
  function skill(q) {
    var t = pick(q)[0]; if (t) return known(t);
    var out = words(q); if (out.length) return out;
    t = nearest(q); return t ? known(t, 'Showing ' + t[0]) : [];
  }
  function job(text, strict) {
    var shown = [], only = [], none = [], edu = [], listedT = [];
    pick(text, strict).forEach(function (t) {
      var r = proof(t[2] || t[1], 1)[0];
      if (r) (r.l.edu ? edu : shown).push({ t: t[0], r: r }); else if (inSkills(t)) { only.push(t[0]); listedT.push(t); } else none.push(t[0]);
    });
    function rows(list, g) { return list.map(function (x) { return { g: g + ' (' + list.length + ')', t: x.t, hint: x.r.l.src, d: mark(x.r), run: visit(x.r.l) }; }); }
    var out = rows(shown, 'Shown in my work').concat(rows(edu, 'Education'));
    if (only.length) out.push({ g: 'Listed in skills, no project here yet (' + only.length + ')', t: only.join(', '), run: toSkill(named(listedT)) });
    if (none.length) out.push({ g: 'Not on this page (' + none.length + ')', t: none.join(', '), hint: 'ask me', run: go('#contact') });
    var n = shown.length + edu.length + only.length + none.length;
    if (n) out.note = '<b>' + n + (n === 1 ? ' skill' : ' skills') + ' recognised:</b> ' + [shown.length + ' shown in my work', edu.length && edu.length + ' from my degrees', only.length && only.length + ' listed only', none.length && none.length + ' not here'].filter(Boolean).join(', ') + '.' + (strict ? ' Other requirements in the text, such as years of experience, are not checked.' : '');
    return out;
  }
  function long(q) { return q.length > 90 || q.split(/\s+/).length > 12; }

  window.mrFind = {
    /* a pasted description, or a short list such as "Python, Docker, AWS" */
    isJob: function (q) { return long(q) || pick(q).length > 1; },
    slug: function (id) { return SLUG[id]; },
    /* null while the homepage text is still loading (journal page) */
    find: function (q) { if (!lines) return null; return this.isJob(q) ? job(q, long(q)) : q.length > 1 ? skill(q) : []; },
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
    window.openProject(i); (matchMedia('(max-width: 700px) and (orientation: portrait)').matches ? document.querySelector('.stage') : document.getElementById('projects')).scrollIntoView();
  }
  addEventListener('hashchange', fromHash);
  document.addEventListener('DOMContentLoaded', function () {
    fromHash(); index(document);
    try { /* a line chosen on another page */
      var want = sessionStorage.getItem('mr-find'); sessionStorage.removeItem('mr-find');
      var hit = want && lines.filter(function (l) { return l.text === want; })[0]; if (hit) addEventListener('load', visit(hit));
    } catch (e) {}
    /* a skill that a project proves becomes a button that shows the proof */
    var any = false;
    var n0 = 0, box = document.querySelector('#skills .talents'), tip = document.createElement('p'), idle = 'Lit skills have proof on this page. Point at one to see where, or pick it to read the line.';
    document.querySelectorAll('#skills .talent p').forEach(function (p) {
      var parts = txt(p).split(', '); p.textContent = '';
      parts.forEach(function (s, i) {
        var t = pick(s)[0], got = t ? proof(t[2] || t[1], 3) : [], c = document.createElement(got.length ? 'button' : 'span');
        c.className = 'chip'; c.textContent = s; c.style.setProperty('--n', n0++);
        if (got.length) { c.type = 'button'; c.classList.add('sk'); c.dataset.q = s; c.dataset.in = got.map(function (r) { return r.l.src; }).join(', '); any = true; }
        p.appendChild(c); if (i < parts.length - 1) { var sep = document.createElement('span'); sep.className = 'sr-only'; sep.textContent = ', '; p.appendChild(sep); }
      });
    });
    /* pointing at a lit skill names the projects behind it, in a line that never moves the page */
    if (box && any) {
      tip.className = 'sk-line'; tip.setAttribute('aria-hidden', 'true'); tip.textContent = idle; box.appendChild(tip);
      var say = function (e) { var c = e.target.closest && e.target.closest('.sk'); if (!c) { tip.textContent = idle; return; } tip.innerHTML = '<b></b> <span></span>'; tip.firstChild.textContent = c.dataset.q; tip.lastChild.textContent = 'used in ' + c.dataset.in; };
      box.addEventListener('pointerover', say); box.addEventListener('pointerleave', say); box.addEventListener('focusin', say);
    }
    var n = document.getElementById('skillsNote'); if (n && any) n.hidden = false;
  });
})();
