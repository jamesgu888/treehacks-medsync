# 🏥 MedReconcile AI

<p align="center">
  <img src="https://img.shields.io/badge/TreeHacks-2026-FF6B6B?style=for-the-badge&logo=hackclub&logoColor=white" alt="TreeHacks 2026"/>
  <img src="https://img.shields.io/badge/Stanford-University-8C1515?style=for-the-badge&logo=stanford&logoColor=white" alt="Stanford"/>
</p>

<p align="center">
  <strong>AI-Powered Post-Discharge Medication Reconciliation</strong>
  <br />
  <em>Detect dangerous drug interactions before they harm patients</em>
</p>

<p align="center">
  <a href="#-demo">Demo</a> •
  <a href="#-features">Features</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-architecture">Architecture</a>
</p>

---

## 🎯 The Problem

> **30% of patients** experience medication discrepancies at hospital discharge

This leads to:
- ⚠️ Adverse drug events and patient harm
- 🏥 Preventable hospital readmissions  
- 💸 $3.5 billion in annual healthcare costs
- ⏰ Overworked pharmacists doing manual review

Current medication reconciliation is **manual, time-consuming, and error-prone**.

## 💡 Our Solution

MedReconcile AI is an intelligent medication safety platform that:

✅ **Analyzes** discharge medications against pre-admission lists  
✅ **Detects** drug-drug interactions using real NIH RxNav data  
✅ **Visualizes** complex drug relationships with 2D/3D knowledge graphs  
✅ **Maps** CYP450 enzyme pathways for metabolic interaction detection  
✅ **Provides** AI-powered clinical recommendations with evidence citations  
✅ **Exports** professional reconciliation reports in PDF format  

---

## 🚀 Demo

**Live Demo:** Try the demo at `/app` with these credentials:
- **Email:** demo@hospital.org
- **Password:** demo123

### Screenshots

<details>
<summary>📸 Click to view screenshots</summary>

#### Dashboard with Risk Assessment
- Real-time AI-powered risk scoring
- Interactive medication cards
- Drug interaction alerts

#### Knowledge Graph Visualization
- 2D/3D force-directed graphs
- CYP450 enzyme pathway mapping
- Click-to-explore drug relationships

#### Clinical Reasoning Chain
- Step-by-step AI analysis
- Evidence-based recommendations
- Confidence scoring

</details>

---

## ✨ Features

### Core Functionality

| Feature | Description |
|---------|-------------|
| 🔬 **Real Drug Data** | Live NIH RxNav & OpenFDA API integration |
| 🤖 **AI Analysis** | Claude-powered clinical reasoning |
| 🧬 **CYP450 Enzymes** | Metabolic pathway analysis (6 major enzymes) |
| 🌐 **Knowledge Graph** | Interactive 2D/3D drug visualization |
| 📊 **Risk Assessment** | Animated risk gauge with severity scoring |
| 📄 **PDF Reports** | Professional reconciliation documents |

### Advanced Features

| Feature | Description |
|---------|-------------|
| 💊 **Drug Detail Modal** | OpenFDA adverse events & boxed warnings |
| 🧪 **Lab Integration** | Renal function alerts, CKD staging |
| 🔐 **Auth System** | Split-screen login with demo account |
| 🗣️ **Voice Input** | Speech-to-text medication entry |
| ⌨️ **Keyboard Shortcuts** | Power user navigation (press `?`) |
| 📱 **Responsive Design** | Mobile-ready tablet interface |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    MedReconcile AI Frontend                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐   │
│  │Dashboard │ │Knowledge │ │ CYP450   │ │  AI Reasoning    │   │
│  │ + Risk   │ │  Graph   │ │  Panel   │ │    Timeline      │   │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Next.js 16 API Routes                       │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐   │
│  │/api/    │ │/api/    │ │/api/    │ │/api/    │ │/api/    │   │
│  │reconcile│ │graph    │ │drugs/   │ │inter-   │ │mcp      │   │
│  │         │ │         │ │info     │ │actions  │ │         │   │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘   │
└─────────────────────────────────────────────────────────────────┘
        │              │                │               │
        ▼              ▼                ▼               ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│  NIH RxNav   │ │   OpenFDA    │ │   PubMed     │ │  Claude AI   │
│   Drug DB    │ │Adverse Events│ │  Evidence    │ │   Analysis   │
│  (Free API)  │ │  (Free API)  │ │  (Free API)  │ │  (API Key)   │
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js 20+** (we use 22.x)
- **Anthropic API Key** (for AI features)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/treehacks-medrec.git
cd treehacks-medrec

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# 4. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

### Environment Variables

```env
# Required for AI features
ANTHROPIC_API_KEY=sk-ant-api03-...

# Optional: Neo4j for extended knowledge graph
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=your_password
```

---

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── app/page.tsx          # Main dashboard
│   ├── auth/                 # Login & Signup pages
│   ├── mcp/page.tsx          # MCP architecture demo
│   └── api/
│       ├── reconcile/        # Main analysis endpoint
│       ├── graph/            # Knowledge graph endpoints
│       ├── drugs/info/       # Drug details + OpenFDA
│       ├── drugs/search/     # Drug autocomplete
│       └── interactions/     # Interaction checking
├── components/
│   ├── KnowledgeGraph.tsx    # 2D force graph
│   ├── KnowledgeGraph3D.tsx  # 3D WebGL graph
│   ├── CYP450Panel.tsx       # Enzyme pathway panel
│   ├── AnimatedRiskGauge.tsx # Risk score visualization
│   ├── DrugDetailModal.tsx   # Drug info modal
│   └── ui/                   # Skeleton, Tooltip, etc.
├── lib/
│   ├── rxnav.ts              # NIH RxNav integration
│   ├── openfda.ts            # FDA adverse events
│   ├── cyp450.ts             # CYP450 enzyme database
│   ├── knowledge-graph.ts    # Graph data structures
│   ├── pdf-report.ts         # PDF generation
│   └── claude.ts             # Claude AI integration
└── types/
    └── index.ts              # TypeScript definitions
```

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | Next.js 16 + App Router |
| **React** | v19 with Server Components |
| **Styling** | Tailwind CSS 4 |
| **Animations** | Framer Motion |
| **AI** | Anthropic Claude Sonnet 4 |
| **Graphs** | react-force-graph-2d/3d, D3.js |
| **PDF** | jspdf + jspdf-autotable |
| **Icons** | Lucide React |
| **UI** | Radix UI primitives |

---

## 🏆 TreeHacks Prizes Targeted

| Prize | How We Address It |
|-------|-------------------|
| 🏥 **Healthcare Track** | Core medication safety application |
| 🤖 **Anthropic** | Claude AI for analysis & recommendations |
| 📚 **OpenEvidence** | Clinical evidence from PubMed/FDA |
| 🎨 **Best UI/UX** | Polished design with micro-interactions |
| ⚡ **Best Use of AI** | Multi-source AI with real clinical data |

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `?` | Show keyboard shortcuts help |
| `Ctrl+S` | Export PDF report |
| `Ctrl+P` | Print report |
| `Ctrl+K` | Focus medication search |
| `1-6` | Switch tabs |
| `Esc` | Close modals |

---

## 🛡️ Safety & Disclaimers

⚠️ **This is a hackathon project for demonstration purposes.**

- All recommendations should be reviewed by qualified healthcare professionals
- Drug interaction data is sourced from NIH but may not be exhaustive
- AI analysis should supplement, not replace, clinical judgment
- Not FDA approved for clinical use

---

## 📊 Data Sources

| Source | Data Type | API |
|--------|-----------|-----|
| **NIH RxNav** | Drug interactions, RxCUI, classes | Free |
| **OpenFDA** | Adverse events, drug labels | Free |
| **PubMed** | Clinical evidence, citations | Free |
| **Claude AI** | Analysis, recommendations | API Key |

---

## 🧪 Development

```bash
# Type checking
npm run build

# Development with hot reload
npm run dev

# Lint code
npm run lint
```

---

## 📝 License

MIT License - see [LICENSE](LICENSE) for details.

---

## 👥 Team

Built with ❤️ at **TreeHacks 2026** • Stanford University

---

<p align="center">
  <strong>MedReconcile AI</strong>
  <br />
  <em>Making medication reconciliation safer, faster, and smarter.</em>
</p>

<p align="center">
  <a href="https://treehacks.com">
    <img src="https://img.shields.io/badge/TreeHacks-2026-FF6B6B?style=flat-square" alt="TreeHacks 2026"/>
  </a>
  <a href="https://anthropic.com">
    <img src="https://img.shields.io/badge/Powered%20by-Claude%20AI-orange?style=flat-square" alt="Claude AI"/>
  </a>
  <a href="https://rxnav.nlm.nih.gov">
    <img src="https://img.shields.io/badge/NIH-RxNav-green?style=flat-square" alt="RxNav"/>
  </a>
</p>
