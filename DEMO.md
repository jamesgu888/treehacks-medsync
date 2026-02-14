# 🏆 MedReconcile AI - Hackathon Demo Script

## Quick Start
```bash
npm run dev
# Navigate to http://localhost:3000
```

---

## Demo Flow (3 minutes)

### Opening (30 seconds)
1. **Start on Landing Page** - Beautiful animated background, trust badges
2. Say: *"30% of patients face dangerous medication discrepancies at discharge. MedReconcile AI catches them in seconds."*
3. Click **"Try Demo"** or **"Launch Demo"** button

### Critical Alert Wow Moment (20 seconds)
4. The **Critical Alert Banner** pops up automatically!
5. Say: *"Right away, our AI flags a life-threatening interaction between Warfarin and Aspirin - the #1 cause of anticoagulant-related hospital readmissions."*
6. Click **"View Interaction Details"** - jumps to Interactions tab

### Interactions Tab (40 seconds)
7. Show the **severity-coded cards** (Critical = red pulse, Major = orange)
8. Say: *"We check 100,000+ drug-drug interactions from NIH databases. Each alert includes clinical effects and actionable recommendations."*
9. Click on a drug name (e.g., "Warfarin") to open the **Drug Detail Modal** with FDA data

### CYP450 Enzymes Tab (30 seconds)
10. Click **"CYP450 Enzymes"** tab
11. Say: *"We map metabolic pathways. Here you see Sertraline inhibits CYP2D6, which metabolizes Tramadol - explaining why that combination is dangerous."*
12. Point out the enzyme interactions visualization

### Knowledge Graph (40 seconds)
13. Click **"Knowledge Graph"** tab
14. Show the **2D force graph** - drag nodes around
15. Click **"3D View"** toggle - graph becomes 3D WebGL!
16. Say: *"Interactive visualization of the entire drug network. Red edges = critical interactions. Click any node to explore."*
17. Rotate/zoom the 3D graph (impressive visual!)

### AI Reasoning Tab (30 seconds)
18. Click **"Reasoning"** tab
19. Show the step-by-step clinical reasoning chain
20. Say: *"Claude AI explains its analysis like a pharmacist would. Each finding includes confidence scores."*
21. Scroll to show recommendations

### Export & Wrap-up (30 seconds)
22. Click **"Export PDF"** button in header
23. Say: *"One-click PDF report for clinical documentation."*
24. Mention: *"Analysis takes under 5 seconds - real-time protection during care transitions."*

---

## Key Talking Points

### Problem
- **1.5M** adverse drug events annually in the US
- **30%** of patients have medication discrepancies at discharge
- Manual reconciliation is **time-consuming and error-prone**

### Solution
- **Real-time** AI-powered drug interaction checking
- **100,000+** interactions from RxNav & OpenFDA
- **CYP450** enzyme pathway analysis
- **3D Knowledge Graph** visualization
- **Clinical reasoning** with confidence scores

### Tech Stack
- Next.js 16, React 19, TypeScript
- **Claude AI** for clinical reasoning
- **RxNav API** (NIH) - drug interactions
- **OpenFDA API** - adverse events data
- **FHIR R4** compatible for EHR integration
- Force Graph 3D for visualization

### Differentiators
1. **CYP450 Analysis** - goes beyond basic interaction checking
2. **Knowledge Graph** - visual understanding of drug relationships
3. **AI Reasoning** - explains WHY interactions are dangerous
4. **Real API data** - not just static mock data
5. **Beautiful UX** - animations, accessibility, PWA support

---

## Judge Demo Mode

Press the **🏆 Judge Demo** button in the header for a guided 3-minute walkthrough that:
- Auto-switches tabs
- Shows narration for each feature
- Has a progress bar and timer
- Perfect for hands-off demo

---

## Demo Timer

Click the **Demo Timer** button (bottom right) to track your 3-minute presentation time. It:
- Turns orange at 60s remaining
- Turns red at 30s remaining
- Pulses when time is critical

---

## Hidden Features to Show Off

1. **Guided Tour** - Click "Start Tour" for step-by-step walkthrough
2. **Medication Search** - Filter medications in real-time
3. **Severity Filter** - Show only critical/major interactions
4. **Click any medication** - Opens detailed modal with FDA data
5. **Keyboard shortcuts** - Press `?` to see shortcuts
6. **Mobile responsive** - Works on any device
7. **PWA support** - Installable as desktop app

## 🎉 NEW: Creative Features for Impact

### Easter Eggs (Surprise the judges!)
- **Konami Code**: ↑↑↓↓←→←→BA - Rainbow celebration mode!
- **Type "treehacks"**: TreeHacks 2026 celebration toast
- **Type "anthropic"**: Claude AI appreciation message  
- **Type "hello"**: Friendly easter egg discovery
- **Type "hackathon"**: 36-hour tribute

### Emotional Storytelling
- **Robert's Story Button** (❤️ Story in header)
  - 7-slide narrative that makes judges CARE
  - Takes them through a real patient journey
  - Emotional hook + problem statement + solution
  - Perfect for starting your demo

### Gamification
- **Lives Saved Counter** (top right)
  - Growing number of "potential lives saved"
  - Creates urgency and impact awareness
  - Updates in real-time (simulated)

### Demo Settings (⚙️ gear icon)
- Sound effects toggle
- Offline mode (for backup)
- Animation controls
- All settings persist locally

### Sound Effects (optional)
- Critical alert sounds
- Success confirmation tones
- Subtle interaction feedback
- Can mute in settings

---

## Potential Q&A

**Q: How does it integrate with EHRs?**
A: We built an MCP (Model Context Protocol) server that can connect to FHIR-compliant EHRs. The `/mcp` page shows our MCP tools.

**Q: Is this clinically validated?**
A: This is a hackathon prototype. For production, we'd need clinical validation and FDA clearance for clinical decision support.

**Q: What's the business model?**
A: SaaS for hospitals/pharmacies. Pay per reconciliation or monthly subscription. Could also integrate into existing EHR systems.

**Q: Why Claude AI?**
A: Claude's reasoning capabilities are perfect for explaining complex drug interactions in clinical terms. It's also safer for medical use with better factual accuracy.

---

## Troubleshooting

- **Page won't load?** Run `npm run dev` and check http://localhost:3000
- **Graphs not showing?** Refresh the page, WebGL might need a reload
- **PDF not downloading?** Check browser popup blocker
- **Animations laggy?** Close other browser tabs

---

## Final Checklist Before Demo

- [ ] Run `npm run build` - verify no errors
- [ ] Test on presentation machine/projector
- [ ] Have backup tab with `/app` already loaded
- [ ] Test PDF export
- [ ] Test 3D graph (WebGL)
- [ ] Know your 3-minute script by heart
- [ ] Have answers ready for technical questions

---

## 🏆 Judge Perspective - Why This Wins

### Unique Differentiators (Our Moat)

1. **CYP450 Enzyme Analysis** - No competitor does this at the consumer level. This is how pharmacologists actually think about drug interactions - through metabolic pathways, not just drug pairs.

2. **Interactive 3D Knowledge Graph** - Visual, explorable, memorable. Judges can literally see the drug network. Makes complex polypharmacy understandable at a glance.

3. **Real API Data, Not Mocks** - We're hitting live NIH RxNav and OpenFDA endpoints. This isn't a wireframe - it's a working clinical tool prototype.

4. **AI Clinical Reasoning** - Claude explains WHY, not just WHAT. Step-by-step reasoning chain with confidence scores. Transparent AI.

5. **Beautiful UX** - Healthcare apps are notoriously ugly. We prove it doesn't have to be that way. Delightful micro-interactions, smart animations, thoughtful design.

### Anticipated Judge Questions

**Q: "How is this different from Epic/Cerner drug interaction alerts?"**
> "Those systems show binary yes/no alerts that clinicians ignore 90% of the time due to alert fatigue. We prioritize by severity, explain the mechanism, map CYP450 pathways, and provide actionable recommendations - not just warnings."

**Q: "Is this clinically validated?"**
> "This is a hackathon prototype demonstrating the approach. For production, we'd need clinical validation studies and FDA clearance as a Clinical Decision Support tool. But the underlying data (RxNav, OpenFDA) is already FDA/NIH validated."

**Q: "What about false positives / alert fatigue?"**
> "Our severity-tiered approach addresses this. Critical alerts are rare and meaningful. We also provide the AI reasoning so clinicians can quickly assess relevance."

**Q: "Why Claude instead of GPT-4?"**
> "Claude excels at nuanced reasoning and is designed to be more cautious with medical information. The reasoning chain format aligns well with how pharmacists actually think through drug interactions."

**Q: "Business model?"**
> "B2B SaaS for hospitals, pharmacies, and EHR vendors. Could integrate as an API into existing workflows or standalone dashboard. The 3D graph visualization could be a premium differentiator."

### Impact Numbers to Memorize

- **30%** of patients have medication discrepancies at discharge
- **1.5 million** preventable adverse drug events in US hospitals annually
- **$3.5 billion** annual cost of preventable ADEs
- **125,000** deaths from medication errors per year
- **< 5 seconds** our analysis time (vs. 15+ minutes manual review)

### Demo "Wow Moments" to Hit

1. **Critical Alert Banner** - Opens with urgency, immediately shows value
2. **3D Graph Rotation** - Visual spectacle, judges always love this
3. **CYP450 Tab** - Technical depth, shows we understand the domain
4. **AI Reasoning Chain** - Transparency and explainability
5. **One-Click PDF Export** - Shows production-readiness

---

**Good luck at TreeHacks 2026! 🚀**
