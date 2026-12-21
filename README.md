# ClarityAI Studio — AI Topic Explainer

An end-to-end interactive web application for turning complex AI topics into **tight, audience-tailored, source-grounded, and accessible video explainers**.

Works **100% offline out of the box** using a built-in Explainer Engine (curated deep AI topics + dynamic synthesizer for any custom topic), and optionally supports any OpenAI-compatible or Gemini API endpoint via environment variables.

## Features

- **Audience & Video Explainer**: Tailor explanations across 5 audience profiles (*Curious Beginner*, *General Audience*, *CS/AI Student*, *Executive/PM*, *ML Engineer*). Includes an interactive **Video Storyboard Preview** modal with animated progress segments, keyboard controls (`Space`, `ArrowLeft`/`ArrowRight`, `Esc`), live closed captions, and Web Speech API voiceover.
- **Tight Script Structure**: Strict 6-beat architecture (*Hook → Core Principle → How It Works → Concrete Example → Limit / Myth Check → Takeaway*) with live word-budget meters, speaking rate (`WPM`) slider, estimated runtime, beat reordering, and one-click **Auto-Tighten**.
- **Source & Fact Controls**: Add, verify, and link grounding citations directly to script beats. Toggle verification strictness (*Strict Grounding*, *Balanced*, *Exploratory*), classify beat claims (*Verified*, *Analogy*, *Example/Assumption*, *Needs Check*), and maintain a reference notes scratchpad.
- **Format & Accessibility**: Compile one script into **6 export formats** (*Video Storyboard Markdown*, *Slide Deck Outline*, *Short Thread*, *Voiceover Script*, *SRT Captions*, and *Project JSON*) with Copy & Download. Built-in accessibility suite includes **High-Contrast Mode**, **Wide Reading Spacing**, **Reduced Motion**, **Font Scaling (SM–XL)**, **Plain Language Mode**, **Always-On Captions**, live **Alt-Text Coverage**, and **Flesch-Kincaid Reading Grade**.
- **Core Principle Anchor**: Dedicated editable card keeping every beat tied to one memorable truth, mental model equation, visual metaphor, *Remember This*, and *Avoid Thinking*.
- **Scope & State Inputs**: Manage *In-Scope*, *Out-of-Scope*, and *Prerequisites* tags, category, depth level (`1–5`), tone, workflow state (*Draft → Fact-Check → Ready to Record → Published*), readiness gate checklist, and multi-project persistence via `localStorage`.
- **Method Fit Matrix**: Transparently scores 6 explanation methods (*Analogy-First*, *First-Principles*, *Problem → Solution*, *Visual Walkthrough*, *Socratic Q&A*, *Compare & Contrast*) against your audience, category, pacing budget, and depth level—with one-click script adaptation.

## Tech Stack

- **React 18** + **TypeScript (strict)**
- **Vite 6**
- **Tailwind CSS 3**
- **Lucide React** icons
- **Web Speech API** for built-in voiceover preview

## Project Structure

```
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── vite-env.d.ts
    ├── types/explainer.ts
    ├── data/
    │   ├── presets.ts
    │   └── methodFit.ts
    ├── utils/
    │   ├── engine.ts
    │   ├── exporters.ts
    │   └── storage.ts
    └── components/
        ├── Header.tsx
        ├── TopicSidebar.tsx
        ├── CorePrincipleCard.tsx
        ├── MethodFitPanel.tsx
        ├── ScriptBuilder.tsx
        ├── SourceFactPanel.tsx
        ├── FormatAccessibilityPanel.tsx
        ├── VideoPreviewModal.tsx
        └── Toast.tsx
```

## Setup & Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Optional environment configuration:**
   Copy `.env.example` to `.env` if you want to connect a live AI API endpoint. Leave values blank to use the built-in local Explainer Engine.
   ```bash
   cp .env.example .env
   ```

   | Variable | Description | Default |
   | --- | --- | --- |
   | `VITE_AI_API_URL` | Optional OpenAI-compatible chat completions endpoint | *(empty — offline engine)* |
   | `VITE_AI_API_KEY` | API key for the endpoint above (never commit real keys!) | *(empty)* |
   | `VITE_AI_MODEL` | Model identifier to request | `gemini-2.0-flash` |
   | `VITE_APP_NAME` | Custom header brand title | `ClarityAI Studio` |

   > **Security note:** Client-side `VITE_*` keys are bundled into the browser build. For production deployments with private API keys, proxy requests through a backend endpoint.

3. **Start the dev server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`.

4. **Type-check & build for production:**
   ```bash
   npm run build
   npm run preview
   ```

## License

MIT
