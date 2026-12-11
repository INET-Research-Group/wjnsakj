/* All portfolio content lives here. Source of truth: Basmala's CV (Dec 2026) and her public GitHub READMEs.
   Edit this file to update the site; nothing else needs to change. */
window.BT = {
  profile: {
    name: "Basmala Taha",
    fullName: "Basmala Taha Mohamed",
    role: "AI engineer and researcher",
    email: "basmala.taha@ejust.edu.eg",
    linkedin: "https://www.linkedin.com/in/basmala-taha-796a701b2/",
    github: "https://github.com/BasmalaTahaa",
    summary: "AI engineer and researcher building ML, deep learning and reinforcement learning systems with an emphasis on rigorous evaluation, safety guardrails and reproducibility.",
    education: {
      school: "Egypt-Japan University of Science and Technology (E-JUST)",
      degree: "BSc in Computer Science and Information Technology",
      when: "Oct 2022 – Sep 2026", where: "Alexandria, Egypt",
      detail: "CGPA 3.24/4.00 over 134 credit hours. Last two years: 3.59/4.00 (Fall 2024 – Spring 2026)."
    },
    languages: "Arabic (native), English (fluent)"
  },

  /* Lines the twin speaks when a view opens */
  lines: {
    home: "Hello, I'm Basmala's digital twin. I'm here to introduce you to her research, her experiments and the systems she builds. Where would you like to explore first?",
    about: "This is the human I'm modelled on. She graduated from E-JUST in 2026 and already works across three research groups.",
    research: "Six research domains orbit one core. Pick a world and I'll take you there.",
    projects: "These run live in your browser. Each one is a small, honest model of the real project. Poke at them.",
    publications: "Six manuscripts. Four are peer-reviewed conference papers, two are under review. I keep the two groups clearly apart.",
    skills: "Skills only matter when they connect. Select a node and I'll show you where she used it.",
    journey: "Her path so far, wound into a double helix. Step along it.",
    contact: "Want to work with her? Open a channel and I'll route you to the human.",
    poke: [
      "That tickles. I'm {N} points of light sampled from her photograph.",
      "She calibrated a network digital twin on 2,617 Mininet measurements.",
      "Her COMO-RL agent rediscovered ketorolac, ketoprofen and losmapimod with no pharmacological prior.",
      "She was selected among the top 20 of 400+ applicants for the Ibn Sina Neurotech School.",
      "Her safety gateway cut SLA violations from 5.5% to 0.8% in closed loop on Mininet.",
      "She reviewed papers on the programme committee of IFIP IoT 2026."
    ]
  },

  about: {
    headline: "She researches, experiments and builds intelligent systems, then tests them hard.",
    points: [
      "Works where AI research meets real scientific and engineering problems: metabolic networks, IoT networks, medical images, biosignals.",
      "Cares about rigorous evaluation: held-out splits, multi-seed protocols, calibration against real measurements, guardrails before actions run.",
      "Four peer-reviewed conference papers and two manuscripts under review within one year of graduation."
    ],
    stats: [
      { n: 4, label: "peer-reviewed conference papers" },
      { n: 2, label: "manuscripts under review" },
      { n: 3, label: "research groups she works in" },
      { n: 20, pre: "top ", label: "of 400+ applicants, Ibn Sina Neurotech School" }
    ],
    now: [
      ["Coordinator and research assistant", "INet Research Group", "Digital twin-driven safe exploration for autonomous IoT networks"],
      ["Research assistant (project-based)", "United Arab Emirates University", "Multi-agent RL and digital twins for autonomous vehicles"],
      ["Research assistant", "MIND Lab", "Deep learning for medical informatics and computational neuroscience"]
    ],
    interests: ["Reinforcement learning", "Digital twins", "Autonomous systems", "IoT", "Computational biology", "AI-driven drug discovery", "Biomedical AI"]
  },

  domains: [
    { id: "rl", name: "Reinforcement learning", short: "RL", color: "#6fe7dd",
      intro: "Agents that learn by acting. She frames hard search problems as RL: gene inhibition on a metabolic model, residual control on a network twin, coordination between vehicles.",
      evidence: [
        "COMO-RL: genome-scale metabolic simulations as the environment, gene-inhibition actions, flux-based states and a custom reward.",
        "TG-RSAC, a twin-guided residual agent, beat every model-free RL and MPC agent in 10 of 10 seeds.",
        "Multi-agent RL for coordinated decision-making on the UAEU autonomous vehicles project."
      ],
      projects: ["como", "dtsafe"], pubs: [2] },
    { id: "twin", name: "Digital twins and autonomous IoT", short: "Twins + IoT", color: "#8a96ff",
      intro: "A calibrated simulation that stands in for the real network, so an agent can explore without breaking anything. This is her main line of work at the INet Research Group.",
      evidence: [
        "Calibrated a mechanistic latency and throughput twin on 2,617 Mininet measurements across 3 topologies.",
        "Designed the lab's evaluation harness: RL policies against rule-based and LLM-assisted planners on identical twin-simulated configurations.",
        "Reproducibility study of TwinNet with a comparison of graph neural network architectures."
      ],
      projects: ["dtsafe"], pubs: [4, 3] },
    { id: "bio", name: "Computational biology and drug discovery", short: "Comp. biology", color: "#7ef0a8",
      intro: "Biology as a search space. Metabolic models, drug and cell-line graphs, and sequence alignment, each treated as an optimisation problem with a careful evaluation protocol.",
      evidence: [
        "COMO-RL recovered clinically used anti-inflammatory compounds with no pharmacological prior.",
        "Heterogeneous drug and cell-line graph with Mamba encoders, evaluated leave-drug-out.",
        "Score-guided pruning that extends wavefront alignment beyond edit distance."
      ],
      projects: ["como", "wfa"], pubs: [2, 1, 5] },
    { id: "med", name: "Biomedical AI", short: "Biomedical AI", color: "#ffbf7a",
      intro: "Models for medical images and biosignals, validated statistically. From skin-condition classification to EEG and fMRI.",
      evidence: [
        "Skintelix: stacked ensemble of three CNNs reaching 90.9% accuracy on 8 skin-condition classes.",
        "MIND Lab: model development and statistical validation on EEG and fMRI datasets.",
        "Ibn Sina Neurotech School: ML models for EEG-based inner speech classification."
      ],
      projects: ["skintelix"], pubs: [6] },
    { id: "agent", name: "LLM and agentic systems", short: "LLM + agents", color: "#c9a8ff",
      intro: "LLMs as planners inside a system that is measured, not trusted. Retrieval, agent-style workflows and guardrails that vet an action before it runs.",
      evidence: [
        "LLM-assisted planners evaluated side by side with RL policies in the INet evaluation harness.",
        "RAG with LangChain and Qdrant; agent-style workflows in n8n.",
        "Safety gateway design: each proposed action is vetted on the twin before execution."
      ],
      projects: ["dtsafe"], pubs: [] },
    { id: "ind", name: "Industrial sequence intelligence", short: "Industrial AI", color: "#9fd0ff",
      intro: "Multivariate sensor streams from machines. Catch the fault before it happens, and catch the anomaly while it happens.",
      evidence: [
        "Predictive maintenance on NASA C-MAPSS FD004: 97.6% balanced accuracy with GRU + WOA.",
        "Bidirectional Mamba framework for anomaly detection in IIoT systems, from the IEEE IES Generative AI Challenge finals."
      ],
      projects: ["pm"], pubs: [3] }
  ],

  projects: [
    { id: "como", name: "COMO-RL", title: "Reinforcement learning for metabolic target discovery", year: "2026", tag: "Graduation project",
      stack: ["Python", "COBRApy", "FBA / MoMA", "Reinforcement learning", "Metaheuristics"],
      problem: "Which genes should you inhibit, together, to push a cell's metabolism away from a disease state without stopping it from functioning?",
      motivation: "Multi-gene targets are a combinatorial search. Screening every combination on a genome-scale model does not scale, and single-gene screens miss combinations that only work together.",
      method: "Target discovery framed as an RL problem. Genome-scale metabolic model simulations (FBA and MoMA) are the environment, actions inhibit genes, states are flux-based, and a custom reward scores each outcome.",
      did: ["Formulated target discovery as an RL problem end to end.", "Benchmarked the agent against five metaheuristic optimizers."],
      results: ["Recovered clinically used anti-inflammatory compounds (ketorolac, ketoprofen, losmapimod) with no pharmacological prior.", "Graded A+ in both parts of the graduation project.", "Manuscript under review at BioData Mining (first-round reviews received)."],
      links: [], pubs: [2],
      demoNote: "Toy network with 9 reactions, solved live by max-flow and tabular Q-learning. The real project uses genome-scale models with FBA/MoMA in COBRApy." },
    { id: "dtsafe", name: "Twin-driven safe exploration", title: "Digital twin-driven safe exploration for IoT networks", year: "2026", tag: "INet Research Group",
      stack: ["Mininet", "Stable-Baselines3", "Gymnasium", "DQN / PPO / SAC", "MPC"],
      problem: "An RL agent has to explore to learn, but exploring on a live network breaks service-level agreements.",
      motivation: "If a calibrated twin can predict what an action will do, the agent can try it there first and the real network only sees actions that passed.",
      method: "A mechanistic latency and throughput digital twin calibrated on Mininet measurements, a twin-guided residual agent (TG-RSAC), and a safety gateway that vets each proposed action on the twin before execution.",
      did: ["Calibrated the twin on 2,617 Mininet measurements across 3 topologies.", "Compared DQN, PPO, SAC, MPC and TG-RSAC over 10 seeds.", "Added the safety gateway (guardrail)."],
      results: ["The twin predicts 86.1% of held-out latencies within ±10%, at the measured noise ceiling (84.8%).", "TG-RSAC beat every model-free RL and MPC agent in 10 of 10 seeds.", "The gateway cut SLA violations by 55–63%. In closed loop on Mininet, violations fell from 5.5% to 0.8%."],
      links: [], pubs: [4],
      demoNote: "Toy three-path network simulated in your browser with a deliberately imperfect twin. The project's reported results are listed in the dossier." },
    { id: "skintelix", name: "Skintelix", title: "Skin condition classification system", year: "Oct 2025", tag: "Team project",
      stack: ["PyTorch", "Optuna", "LightGBM", "ConvNeXt", "EfficientNet", "ResNet", "Streamlit"],
      problem: "Classify a skin photograph into one of 8 condition classes, reliably enough to be useful as a first look.",
      motivation: "Public skin datasets overlap heavily. Duplicates leak between train and test and inflate accuracy, so the data had to be cleaned before any model could be trusted.",
      method: "Three pretrained CNNs fine-tuned and tuned with Optuna (30 trials per model), then stacked with a LightGBM meta-learner. Images deduplicated with perceptual hashing, CLAHE contrast normalisation, resized to 512×512.",
      did: ["Curated 27,230 unique images across 8 classes from 37,640 collected.", "Fine-tuned and tuned ConvNeXt, EfficientNet and ResNet.", "Stacked their outputs with a LightGBM meta-learner and deployed a Streamlit app."],
      results: ["Optuna tuning raised accuracy from 76–81% to 87–89%.", "The stacked ensemble reached 90.9% accuracy and 0.861 macro-F1.", "Published at JAC-ECC 2025."],
      links: [["GitHub repository", "https://github.com/BasmalaTahaa/Skintelix"], ["Paper on IEEE Xplore", "https://ieeexplore.ieee.org/document/11417528"]], pubs: [6],
      demoNote: "Every number in this diagram is a reported result from the project. Move through the stages to see what each step added." },
    { id: "pm", name: "Predictive maintenance", title: "Predictive maintenance using deep learning", year: "May 2025", tag: "Team project",
      stack: ["GRU", "CNN-LSTM", "Whale Optimization (WOA)", "Optuna", "Genetic algorithm"],
      problem: "Predict that a turbofan engine is about to fail from its multivariate sensor history, early enough to act.",
      motivation: "Failures are rare compared with healthy operation, so a naive model learns to say that everything is fine. The class imbalance has to be handled explicitly.",
      method: "GRU + WOA and CNN + LSTM + Optuna models on NASA's C-MAPSS FD004 sensor time-series, with genetic-algorithm feature selection and a weighted loss for class imbalance.",
      did: ["Built both model families on C-MAPSS FD004.", "Added genetic-algorithm feature selection and the weighted loss."],
      results: ["97.6% balanced accuracy with GRU + WOA.", "98% accuracy with improved F1-score with CNN + LSTM."],
      links: [["GitHub repository", "https://github.com/BasmalaTahaa/EarlyFailureDetection"]], pubs: [],
      demoNote: "Synthetic sensor signal and a simple rolling detector. It illustrates the task, early warning on multivariate windows. It is not the GRU or CNN-LSTM model." },
    { id: "wfa", name: "SG-WFA", title: "Score-guided wavefront alignment", year: "2026", tag: "Algorithms",
      stack: ["Python", "Needleman–Wunsch", "Wavefront alignment", "Benchmarking"],
      problem: "Wavefront alignment is fast for edit distance, but real sequence comparison needs general scoring schemes.",
      motivation: "Classical dynamic programming fills the whole matrix. Wavefront methods touch far fewer cells, so extending them to richer scoring keeps that advantage where it is needed.",
      method: "SG-WFA maintains a dynamic frontier and keeps only high-scoring candidates, a score-based pruning strategy. Implemented alongside Needleman–Wunsch and standard WFA baselines with a benchmarking suite.",
      did: ["Implementation and comparison of NW, WFA and SG-WFA in the public repository."],
      results: ["Peer-reviewed paper at IEEE 3SCEA 2026. See the paper for the benchmark results."],
      links: [["GitHub repository", "https://github.com/BasmalaTahaa/wavefront-score-guided"], ["Paper on ResearchGate", "https://www.researchgate.net/publication/401405368_Extending_Wavefront_Alignment_Beyond_Edit_Distance_via_Score-Guided_Pruning"]], pubs: [5],
      demoNote: "Classic wavefront alignment with edit distance, computed live on your two sequences. The paper's SG-WFA extends this to general scoring with score-guided pruning." }
  ],

  /* status: "review" = under review, "conf" = peer-reviewed conference paper */
  pubs: [
    { n: 1, status: "review", short: "Mamba graph framework for drug response",
      title: "Reliability-Aware State-Space Mamba Enhanced Heterogeneous Graph Framework for Drug Response Prediction",
      venue: "Journal of Big Data", year: 2026, statusText: "Under review",
      note: "Heterogeneous drug and cell-line graph with Mamba encoders; leave-drug-out evaluation.",
      topics: ["Drug response prediction", "Heterogeneous graphs", "Mamba"], link: null },
    { n: 2, status: "review", short: "COMO-RL",
      title: "COMO-RL: Reinforcement Learning for Multi-Gene Metabolic Target Discovery",
      venue: "BioData Mining", year: 2026, statusText: "Under review, first-round reviews received",
      note: "The graduation project, written up as a journal manuscript.",
      topics: ["Reinforcement learning", "Metabolic modelling", "Target discovery"], link: null, project: "como" },
    { n: 3, status: "conf", short: "Bidirectional Mamba for IIoT anomalies",
      title: "Bidirectional Mamba Framework for Anomaly Detection in IIoT Systems",
      venue: "IEEE International Conference on Responsible Artificial Intelligence (IRAI), Melbourne, Australia", year: 2026, statusText: "Peer-reviewed conference paper",
      note: "Selected from the IEEE IES Generative AI Challenge finals (team FaultWhisperers).",
      topics: ["Anomaly detection", "IIoT", "Mamba"],
      link: ["ResearchGate", "https://www.researchgate.net/publication/414829624_Bidirectional_Mamba_Framework_for_Anomaly_Detection_in_IIoT_Systems"] },
    { n: 4, status: "conf", short: "Revisiting TwinNet",
      title: "Revisiting TwinNet: A Reproducibility Study and Comparative Evaluation of Graph Neural Network Architectures",
      venue: "8th IEEE Novel Intelligent and Leading Emerging Sciences Conference (NILES), Nile University, Egypt", year: 2026, statusText: "Peer-reviewed conference paper",
      note: "Reproducibility study of a network digital twin model, with a comparison of GNN architectures.",
      topics: ["Reproducibility", "Graph neural networks", "Network digital twins"],
      link: ["ResearchGate", "https://www.researchgate.net/publication/414829616_Revisiting_TwinNet_A_Reproducibility_Study_and_Comparative_Evaluation_of_Graph_Neural_Network_Architectures"] },
    { n: 5, status: "conf", short: "Wavefront alignment beyond edit distance",
      title: "Extending Wavefront Alignment Beyond Edit Distance via Score-Guided Pruning",
      venue: "IEEE International Conference on Smart Sustainable Systems for Computer and Engineering Applications (3SCEA)", year: 2026, statusText: "Peer-reviewed conference paper",
      note: "Score-guided pruning for wavefront alignment under general scoring schemes.",
      topics: ["Sequence alignment", "Algorithms", "Bioinformatics"], project: "wfa",
      link: ["ResearchGate", "https://www.researchgate.net/publication/401405368_Extending_Wavefront_Alignment_Beyond_Edit_Distance_via_Score-Guided_Pruning"] },
    { n: 6, status: "conf", short: "Stacked ensemble meta-learners",
      title: "Stacked Ensemble of Pretrained Base Models with Hyperparameter Optimization: Logistic Regression vs. LightGBM Meta-Learner Performance",
      venue: "International Japan-Africa Conference on Electronics, Communications and Computations (JAC-ECC)", year: 2025, statusText: "Peer-reviewed conference paper",
      note: "The Skintelix study: which meta-learner stacks three tuned CNNs best.",
      topics: ["Ensembles", "Medical imaging", "Hyperparameter optimisation"], project: "skintelix",
      link: ["IEEE Xplore", "https://ieeexplore.ieee.org/document/11417528"] }
  ],

  /* Knowledge graph. x,y in a -3.2..3.2 by -1.9..1.9 layout; cat picks the colour. */
  skillCats: { core: ["Foundations", "#c9d3e2"], dl: ["Deep learning", "#6fe7dd"], rl: ["RL and optimisation", "#7ef0a8"], net: ["Networks and twins", "#8a96ff"], bio: ["Biology", "#ffbf7a"], llm: ["LLM and agents", "#c9a8ff"] },
  skills: [
    { id: "py", name: "Python + PyTorch", cat: "core", x: -3.0, y: 0.25, w: 1.25, about: "Her working language and framework across every project.", ev: ["All five projects", "Teaching assistant for the Neuromatch Academy deep learning course (Python, PyTorch)"] },
    { id: "ml", name: "Machine learning", cat: "core", x: -1.95, y: 0.85, w: 1.1, about: "Scikit-learn, XGBoost, LightGBM; classification and regression with proper validation.", ev: ["NTI machine learning training (80 hrs)", "LightGBM meta-learner in Skintelix"] },
    { id: "data", name: "Data and SQL", cat: "core", x: -2.55, y: -0.85, w: 0.85, about: "NumPy, Pandas, SQL (PostgreSQL, MySQL, SQL Server), MongoDB, Power BI, Tableau.", ev: ["NTI data analysis training (120 hrs)", "Dataset curation for Skintelix: 37,640 images collected, 27,230 kept"] },
    { id: "aws", name: "AWS + cloud", cat: "core", x: -3.0, y: -1.6, w: 0.8, about: "AWS SageMaker, EC2, S3; Google Cloud BigQuery; Linux.", ev: ["DEPI AWS Machine Learning programme (180 hrs)"] },
    { id: "dl", name: "Deep learning", cat: "dl", x: -0.85, y: 0.45, w: 1.25, about: "CNN and RNN sequence models, fine-tuning pretrained backbones.", ev: ["Skintelix: ConvNeXt, EfficientNet, ResNet", "Predictive maintenance: GRU and CNN-LSTM", "MIND Lab: EEG and fMRI models"] },
    { id: "cnn", name: "CNN fine-tuning", cat: "dl", x: -1.3, y: -0.6, w: 0.85, about: "Fine-tuning pretrained vision backbones on curated medical images.", ev: ["Skintelix: three pretrained CNNs, 76–81% raised to 87–89%"] },
    { id: "ens", name: "Stacked ensembles", cat: "dl", x: -0.35, y: -1.3, w: 0.85, about: "Stacking base models under a meta-learner and comparing meta-learners.", ev: ["Skintelix: 90.9% accuracy, 0.861 macro-F1", "JAC-ECC 2025 paper"] },
    { id: "hpo", name: "Optuna tuning", cat: "rl", x: -1.75, y: -1.5, w: 0.8, about: "Hyperparameter optimisation with a fixed trial budget.", ev: ["Skintelix: 30 trials per model", "Predictive maintenance: CNN + LSTM + Optuna"] },
    { id: "mamba", name: "State-space models (Mamba)", cat: "dl", x: 0.1, y: -0.35, w: 0.95, about: "Mamba encoders for sequences and graphs.", ev: ["Bidirectional Mamba for IIoT anomaly detection (IEEE IRAI 2026)", "Mamba-enhanced drug response graph (under review)"] },
    { id: "gnn", name: "Graph neural networks", cat: "dl", x: 0.35, y: 0.85, w: 0.95, about: "GNN architectures for networks and for biology.", ev: ["Revisiting TwinNet: comparative evaluation of GNN architectures (IEEE NILES 2026)", "Heterogeneous drug and cell-line graph (under review)"] },
    { id: "rl", name: "Reinforcement learning", cat: "rl", x: 1.25, y: 0.1, w: 1.3, about: "Stable-Baselines3, Gymnasium; DQN, PPO, SAC and custom residual agents.", ev: ["COMO-RL", "TG-RSAC on the network twin: best agent in 10 of 10 seeds", "Multi-agent RL at UAEU"] },
    { id: "meta", name: "Metaheuristics", cat: "rl", x: 1.0, y: -1.25, w: 0.85, about: "Genetic algorithms, whale optimisation, simulation-based search.", ev: ["COMO-RL benchmarked against five metaheuristic optimizers", "Predictive maintenance: GRU + WOA, GA feature selection"] },
    { id: "safe", name: "Safe decision-making", cat: "rl", x: 2.45, y: 0.6, w: 1.0, about: "Guardrails that vet an action before it runs.", ev: ["Safety gateway: SLA violations cut by 55–63%", "Closed loop on Mininet: violations from 5.5% to 0.8%"] },
    { id: "eval", name: "Rigorous evaluation", cat: "core", x: 3.1, y: -0.05, w: 1.0, about: "Held-out and multi-seed protocols, calibration against real measurements, reproducibility studies.", ev: ["INet evaluation harness", "10-seed agent comparison", "TwinNet reproducibility study", "Leave-drug-out evaluation"] },
    { id: "netw", name: "Networking", cat: "net", x: -1.6, y: 1.7, w: 0.85, about: "Mininet emulation, NetworkX, latency and throughput measurement.", ev: ["2,617 Mininet measurements across 3 topologies"] },
    { id: "iot", name: "IoT systems", cat: "net", x: -0.4, y: 1.55, w: 0.9, about: "Autonomous IoT network optimisation and industrial IoT.", ev: ["INet Research Group", "IIoT anomaly detection paper", "Programme committee member, IFIP IoT 2026"] },
    { id: "dt", name: "Digital twins", cat: "net", x: 1.0, y: 1.5, w: 1.2, about: "Calibrated simulation that predicts what a real system will do.", ev: ["Twin predicts 86.1% of held-out latencies within ±10%", "Digital twin modelling for autonomous vehicles at UAEU"] },
    { id: "nopt", name: "Network optimisation", cat: "net", x: 2.35, y: 1.6, w: 0.9, about: "Real-time control decisions for autonomous networks.", ev: ["Digital twin-driven safe exploration for IoT networks"] },
    { id: "cb", name: "Computational biology", cat: "bio", x: 0.2, y: -1.85, w: 1.1, about: "Biological systems modelled as networks, graphs and sequences.", ev: ["COMO-RL", "Drug response prediction", "Wavefront alignment"] },
    { id: "gsm", name: "Metabolic modelling", cat: "bio", x: 1.75, y: -1.85, w: 0.95, about: "Genome-scale metabolic models with COBRApy; FBA and MoMA simulations.", ev: ["COMO-RL environment"] },
    { id: "drug", name: "Drug target discovery", cat: "bio", x: 2.75, y: -1.25, w: 1.0, about: "Finding multi-gene targets and repurposing candidates.", ev: ["Recovered ketorolac, ketoprofen and losmapimod with no pharmacological prior"] },
    { id: "align", name: "Sequence alignment", cat: "bio", x: -0.95, y: -1.95, w: 0.8, about: "Needleman–Wunsch, wavefront alignment and score-guided pruning.", ev: ["SG-WFA repository", "IEEE 3SCEA 2026 paper"] },
    { id: "bsig", name: "Biosignals (EEG, fMRI)", cat: "bio", x: -2.75, y: 1.3, w: 0.85, about: "Models and statistical validation on EEG and fMRI.", ev: ["MIND Lab", "Ibn Sina Neurotech School: EEG-based inner speech classification"] },
    { id: "llm", name: "LLM-assisted planning", cat: "llm", x: 1.95, y: -0.68, w: 0.95, about: "LLMs as planners, measured against RL and rule-based baselines.", ev: ["INet evaluation harness: RL policies against rule-based and LLM-assisted planners"] },
    { id: "rag", name: "RAG + agent workflows", cat: "llm", x: 3.1, y: 1.15, w: 0.9, about: "LangChain, Qdrant vector retrieval, n8n workflow automation.", ev: ["Listed in her CV under LLM and agentic AI"] }
  ],
  skillEdges: [
    ["py", "ml"], ["py", "data"], ["data", "aws"], ["ml", "dl"], ["dl", "cnn"], ["cnn", "ens"], ["cnn", "hpo"], ["ml", "ens"],
    ["dl", "mamba"], ["dl", "gnn"], ["dl", "rl"], ["rl", "safe"], ["safe", "eval"], ["rl", "meta"], ["meta", "hpo"],
    ["netw", "iot"], ["iot", "dt"], ["dt", "nopt"], ["dt", "rl"], ["gnn", "dt"], ["nopt", "safe"], ["mamba", "iot"],
    ["cb", "gsm"], ["gsm", "drug"], ["rl", "gsm"], ["cb", "align"], ["mamba", "cb"], ["meta", "gsm"],
    ["rl", "llm"], ["llm", "eval"], ["llm", "rag"], ["safe", "rag"], ["py", "bsig"], ["bsig", "dl"], ["drug", "eval"]
  ],

  journey: [
    { when: "2021 – 2025", kind: "Service", title: "Volunteer", org: "Life Makers (Sona'a Al-Hayah)",
      body: ["Took part in field visits to villages and followed up on individual cases."] },
    { when: "Oct 2022", kind: "Education", title: "Starts a BSc in Computer Science and Information Technology", org: "Egypt-Japan University of Science and Technology, Alexandria",
      body: ["Graduates in September 2026 with 134 credit hours.", "CGPA 3.24/4.00; 3.59/4.00 over the last two years."] },
    { when: "Aug – Oct 2024", kind: "Training", title: "Data analysis and machine learning", org: "NTI",
      body: ["Data analysis, 120 hours: data cleaning and pattern extraction in Excel and Power BI.", "Machine learning, 80 hours: classification and regression with Python and Scikit-learn; PCA and SVM."] },
    { when: "Sep 2024", kind: "Selected", title: "Ibn Sina Neurotech School", org: "Arabs in Neuroscience, IBRO sponsored",
      body: ["Selected among the top 20 out of 400+ applicants for an intensive on-site brain-computer interface programme.", "Built ML models for EEG-based inner speech classification."] },
    { when: "Oct 2024 – May 2025", kind: "Training", title: "AWS Machine Learning", org: "DEPI, 180 hours",
      body: ["SageMaker, grid search and cross-validation."] },
    { when: "2024 – 2026", kind: "Leadership", title: "Clubs at E-JUST", org: "Robotics Club and CS Club",
      body: ["HR member of the Robotics Club: supported HR for about 30 members and helped organise workshops attended by about 150 participants.", "CS Club: mentored the AI track, organised its content and delivered explanatory sessions."] },
    { when: "2025", kind: "Publication", title: "First peer-reviewed paper", org: "JAC-ECC 2025",
      body: ["Stacked ensemble of pretrained base models, the Skintelix study, published in the conference proceedings."] },
    { when: "2026", kind: "Teaching", title: "Teaching assistant", org: "Neuromatch Academy, Deep Learning Course 2026",
      body: ["Supported students in hands-on deep learning tutorials and projects with Python and PyTorch."] },
    { when: "2026 – present", kind: "Research", title: "Research assistant", org: "MIND Lab, AI and biomedical research",
      body: ["Deep learning for medical informatics and computational neuroscience.", "Model development and statistical validation on biomedical datasets including EEG and fMRI."] },
    { when: "2026 – present", kind: "Research", title: "Research assistant, project-based", org: "United Arab Emirates University, autonomous vehicles track",
      body: ["Multi-agent reinforcement learning and digital twin modelling for coordinated decision-making and safe testing in simulation."] },
    { when: "2026", kind: "Honour", title: "Finalist, IEEE IES Generative AI Challenge", org: "IEEE Industrial Electronics Society, team FaultWhisperers",
      body: ["The finalist work became a peer-reviewed paper at IEEE IRAI 2026, Melbourne.", "Also in 2026: invited reviewer on the technical programme committee of IFIP IoT 2026."] },
    { when: "Jul 2026 – present", kind: "Leadership", title: "Coordinator and research assistant", org: "INet Research Group, autonomous IoT network optimisation",
      body: ["Research on digital twin-driven safe exploration: calibrated simulation combined with reinforcement learning for safe real-time control decisions.", "Designed the lab's evaluation harness. Research track lead.", "Owns research operations: experiment tracking, the reporting pipeline and onboarding of new members."] },
    { when: "Sep 2026", kind: "Education", title: "Graduates from E-JUST", org: "BSc in Computer Science and Information Technology",
      body: ["Graduation project COMO-RL graded A+ in both parts.", "Four peer-reviewed conference papers and two manuscripts under review within the year."] }
  ],

  contact: {
    reasons: ["Research collaboration in RL, digital twins or computational biology", "AI engineering roles", "Peer review and programme committees"]
  }
};
