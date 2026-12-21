import {
  AudienceProfile,
  BeatKey,
  ExplanationMethod,
  MethodId,
  SourceItem,
  ToneId,
  TopicCategory,
  WorkflowState,
} from '../types/explainer';

export const AUDIENCES: AudienceProfile[] = [
  {
    id: 'beginner',
    label: 'Curious Beginner',
    shortLabel: 'Beginner',
    description: 'No math or coding background. Needs everyday analogies and visual metaphors.',
    vocabularyLevel: 'Grade 6–8 · Plain Language',
    recommendedDurationSec: 60,
    maxJargonDensity: 0.02,
    defaultMethod: 'analogy',
    accent: 'from-emerald-500 to-teal-500',
  },
  {
    id: 'general',
    label: 'General Audience',
    shortLabel: 'General',
    description: 'Smart non-specialists watching YouTube/LinkedIn explainers for intuition.',
    vocabularyLevel: 'Grade 8–10 · Accessible',
    recommendedDurationSec: 60,
    maxJargonDensity: 0.04,
    defaultMethod: 'problem-solution',
    accent: 'from-sky-500 to-indigo-500',
  },
  {
    id: 'student',
    label: 'CS / AI Student',
    shortLabel: 'Student',
    description: 'Understands basic Python & linear algebra; wants step-by-step mechanics.',
    vocabularyLevel: 'Grade 11–13 · Structured',
    recommendedDurationSec: 90,
    maxJargonDensity: 0.08,
    defaultMethod: 'walkthrough',
    accent: 'from-indigo-500 to-violet-500',
  },
  {
    id: 'executive',
    label: 'Executive / PM',
    shortLabel: 'Executive',
    description: 'Focuses on capabilities, trade-offs, ROI, risk boundaries, and real use cases.',
    vocabularyLevel: 'Business · Outcome-First',
    recommendedDurationSec: 60,
    maxJargonDensity: 0.04,
    defaultMethod: 'compare-contrast',
    accent: 'from-amber-500 to-orange-500',
  },
  {
    id: 'engineer',
    label: 'ML Engineer',
    shortLabel: 'Engineer',
    description: 'Wants architecture details, bottlenecks, latency/cost trade-offs, and failure modes.',
    vocabularyLevel: 'Technical · Precision',
    recommendedDurationSec: 120,
    maxJargonDensity: 0.14,
    defaultMethod: 'first-principles',
    accent: 'from-rose-500 to-pink-500',
  },
];

export const METHODS: ExplanationMethod[] = [
  {
    id: 'analogy',
    label: 'Analogy-First',
    shortLabel: 'Analogy',
    tagline: 'Bridge the unknown AI concept to something familiar in seconds.',
    bestFor: 'Beginners, short-form videos, and abstract concepts like Attention or Embeddings.',
    strengths: ['Instant emotional hook', 'Low cognitive load', 'Highly memorable visual metaphor'],
    watchOut: 'Always name where the analogy breaks down so viewers leave with accurate mental models.',
    structureHint: 'Familiar Scene → Mapping → Real Mechanism → Analogy Limit',
  },
  {
    id: 'first-principles',
    label: 'First-Principles Breakdown',
    shortLabel: 'First Principles',
    tagline: 'Strip away buzzwords and rebuild the idea from simple, undeniable parts.',
    bestFor: 'Engineers, deep-dives, architectures, and training algorithms.',
    strengths: ['High technical accuracy', 'Transferable understanding', 'Exposes real bottlenecks'],
    watchOut: 'Can overwhelm beginners if you introduce more than 3 primitives inside 60 seconds.',
    structureHint: 'Constraint → Core Primitives → Composition → Failure Mode',
  },
  {
    id: 'problem-solution',
    label: 'Problem → Solution Narrative',
    shortLabel: 'Problem → Solution',
    tagline: 'Make the viewer feel the limitation first so the invention feels inevitable.',
    bestFor: 'General audiences, RAG, Fine-Tuning, Agents, and historical breakthroughs.',
    strengths: ['Strong narrative tension', 'Clarifies why it exists', 'Great retention curve'],
    watchOut: 'Avoid spending more than 25% of runtime describing the problem.',
    structureHint: 'Pain Point → Failed Fix → Breakthrough → New Trade-off',
  },
  {
    id: 'walkthrough',
    label: 'Visual Step-by-Step Walkthrough',
    shortLabel: 'Walkthrough',
    tagline: 'Trace one concrete input moving through the system from start to finish.',
    bestFor: 'Students, multi-stage workflows, pipelines, and animated explainers.',
    strengths: ['Crystal clear sequence', 'Easy to storyboard visually', 'Prevents hand-waving'],
    watchOut: 'Keep the example input tiny (3–5 words or items) so viewers can track every step.',
    structureHint: 'Input Token → Stage 1 → Stage 2 → Stage 3 → Output & Edge Case',
  },
  {
    id: 'socratic',
    label: 'Socratic Q&A',
    shortLabel: 'Socratic',
    tagline: 'Ask the exact skeptical question the viewer is thinking and answer it crisply.',
    bestFor: 'AI safety, hallucinations, myths, and conceptual misconceptions.',
    strengths: ['Disarms skepticism', 'Directly cures myths', 'Engaging conversational cadence'],
    watchOut: 'Limit to 2–3 sharp questions or the script feels fragmented.',
    structureHint: 'Burning Question → Surprise Answer → Proof Example → Counter-Question',
  },
  {
    id: 'compare-contrast',
    label: 'Compare & Contrast',
    shortLabel: 'Compare',
    tagline: 'Anchor the concept beside a close cousin people frequently confuse it with.',
    bestFor: 'Executives/PMs, RAG vs Fine-Tuning, AI vs ML, Rules vs Neural Nets.',
    strengths: ['Sharp decision boundary', 'High practical utility', 'Eliminates buzzword fog'],
    watchOut: 'Compare across the same 2–3 criteria (cost, accuracy, freshness) for fairness.',
    structureHint: 'Common Confusion → Side-by-Side Table → Decision Rule → Hybrid Case',
  },
];

export const CATEGORIES: { id: TopicCategory; label: string }[] = [
  { id: 'architecture', label: 'Model Architecture' },
  { id: 'workflow', label: 'Pipeline / Workflow' },
  { id: 'training', label: 'Training & Optimization' },
  { id: 'safety', label: 'Safety & Reliability' },
  { id: 'product', label: 'Product / Strategy' },
  { id: 'theory', label: 'Core AI Theory' },
];

export const TONES: { id: ToneId; label: string; hint: string }[] = [
  { id: 'clear', label: 'Crystal Clear', hint: 'Direct, calm, zero fluff' },
  { id: 'conversational', label: 'Conversational', hint: 'Warm, human, spoken cadence' },
  { id: 'energetic', label: 'Energetic Video', hint: 'Punchy hooks for Shorts/Reels' },
  { id: 'analytical', label: 'Analytical', hint: 'Measured, precise, tradeoff-driven' },
  { id: 'storytelling', label: 'Storytelling', hint: 'Narrative arc & vivid imagery' },
];

export const WORKFLOW_STATES: { id: WorkflowState; label: string; color: string }[] = [
  { id: 'draft', label: 'Draft', color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
  { id: 'fact-check', label: 'Fact-Check', color: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' },
  { id: 'ready', label: 'Ready to Record', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' },
  { id: 'published', label: 'Published', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300' },
];

export const BEAT_BLUEPRINT: {
  key: BeatKey;
  label: string;
  purpose: string;
  targetPct: number;
}[] = [
  {
    key: 'hook',
    label: '1. Hook',
    purpose: 'Stop the scroll in 5 seconds with a sharp question, contrast, or surprise.',
    targetPct: 12,
  },
  {
    key: 'core',
    label: '2. Core Principle',
    purpose: 'State the one-sentence mental model or analogy before any details.',
    targetPct: 18,
  },
  {
    key: 'mechanism',
    label: '3. How It Works',
    purpose: 'Show the minimal 3-step mechanism that produces the behavior.',
    targetPct: 28,
  },
  {
    key: 'example',
    label: '4. Concrete Example',
    purpose: 'Walk through one tiny, real-world input and output the viewer can picture.',
    targetPct: 18,
  },
  {
    key: 'limit',
    label: '5. Limit / Myth Check',
    purpose: 'Name the biggest misconception or failure mode to keep the explanation honest.',
    targetPct: 14,
  },
  {
    key: 'takeaway',
    label: '6. Takeaway',
    purpose: 'End with one sticky rule of thumb the viewer can repeat to someone else.',
    targetPct: 10,
  },
];

export const DURATION_OPTIONS = [
  { value: 30, label: '30s Short', desc: 'TikTok / Reel teaser' },
  { value: 60, label: '60s Tight Explainer', desc: 'Ideal YouTube Short' },
  { value: 90, label: '90s LinkedIn / Demo', desc: 'Balanced depth & pace' },
  { value: 120, label: '2m Deep Intro', desc: 'Mechanics + edge case' },
  { value: 180, label: '3m Mini-Lesson', desc: 'Full classroom arc' },
];

export interface CuratedTopic {
  slug: string;
  topic: string;
  subtitle: string;
  category: TopicCategory;
  recommendedMethod: MethodId;
  oneSentenceTruth: string;
  mentalModel: string;
  visualMetaphor: string;
  rememberThis: string;
  avoidThinking: string;
  inScope: string[];
  outOfScope: string[];
  prerequisites: string[];
  hook: string;
  core: string;
  mechanism: string;
  example: string;
  limit: string;
  takeaway: string;
  visuals: Record<BeatKey, { visualCue: string; altText: string; onScreenText: string }>;
  sources: Omit<SourceItem, 'id'>[];
}

export const CURATED_TOPICS: CuratedTopic[] = [
  {
    slug: 'rag',
    topic: 'Retrieval-Augmented Generation (RAG)',
    subtitle: 'Why giving an AI an open-book library beats memorizing everything',
    category: 'workflow',
    recommendedMethod: 'problem-solution',
    oneSentenceTruth: 'RAG lets an AI look up trusted, current documents right before answering instead of relying only on memory.',
    mentalModel: 'Closed-Book Exam (LLM alone) → Open-Book Exam with an Index (RAG)',
    visualMetaphor: 'A brilliant librarian who checks the exact highlighted page before speaking.',
    rememberThis: 'Search first, then generate — grounding beats guessing.',
    avoidThinking: 'RAG does not retrain or permanently update the model’s weights.',
    inScope: ['Retrieval step', 'Chunking & embeddings intuition', 'Citation grounding', 'Freshness benefit'],
    outOfScope: ['Fine-tuning math', 'Vector DB indexing internals (HNSW)', 'Agentic multi-hop planning'],
    prerequisites: ['Basic idea of what a chatbot/LLM does'],
    hook: 'Ever asked an AI about your company policy and watched it confidently invent a rule that does not exist? That happens because it is taking a closed-book exam.',
    core: 'Retrieval-Augmented Generation—RAG—turns that into an open-book exam. Before the AI writes a single word, it searches your trusted documents and reads the exact relevant snippets.',
    mechanism: 'Three quick steps power it. First, your documents are split into small chunks and stored as meaning-vectors. Second, when you ask a question, the system fetches the closest matching chunks. Third, those chunks are pasted straight into the prompt so the model synthesizes an answer with citations.',
    example: 'Say you ask: “Can I expense headphones?” The retriever grabs Section 4.2 of your 2026 handbook—”up to $150 with manager approval.” The AI replies with that exact limit and links Section 4.2.',
    limit: 'One big catch: RAG cannot fix messy sources. If retrieval misses the right paragraph or your docs contradict each other, the AI will still summarize bad context politely.',
    takeaway: 'Remember this rule: use RAG when facts change or need proof—because looking things up beats memorizing them.',
    visuals: {
      hook: {
        visualCue: 'Split screen: AI wearing a blindfold writing confidently while a red “Citation Missing” stamp flashes.',
        altText: 'Illustration comparing a blindfolded AI making up an answer against a missing citation alert.',
        onScreenText: 'Closed-Book AI = Confident Guessing',
      },
      core: {
        visualCue: 'Blindfold lifts; AI opens a glowing handbook tabbed “Company Docs” with sticky notes.',
        altText: 'Diagram showing an AI opening a tabbed handbook labeled Company Docs.',
        onScreenText: 'RAG = Open-Book Exam for AI',
      },
      mechanism: {
        visualCue: 'Animated 3-step pipeline: 1) Chunk & Embed docs → 2) Retrieve top matches → 3) Prompt + Cite.',
        altText: 'Three-step flowchart showing Chunk and Embed, Retrieve top matches, and Prompt plus Cite.',
        onScreenText: '1. Index  →  2. Retrieve  →  3. Generate',
      },
      example: {
        visualCue: 'User question bubble “Expense headphones?” highlights paragraph 4.2 ($150 limit) and draws an arrow to the cited reply.',
        altText: 'Example card tracing a question about expensing headphones to handbook section 4.2 with a $150 cap.',
        onScreenText: 'Question → Sec. 4.2 ($150) → Cited Answer',
      },
      limit: {
        visualCue: 'Two conflicting sticky notes ($100 vs $150) enter a funnel; a yellow warning badge reads “Garbage In, Grounded Out.”',
        altText: 'Warning diagram showing conflicting source documents producing an unreliable retrieved answer.',
        onScreenText: 'Bad Retrieval = Wrong Context',
      },
      takeaway: {
        visualCue: 'Clean badge fades in: “Facts change? Retrieve them. Style changes? Prompt or Fine-Tune.”',
        altText: 'Summary badge stating to retrieve changing facts and prompt or fine-tune for style.',
        onScreenText: 'Search First. Generate Second.',
      },
    },
    sources: [
      {
        title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
        url: 'https://arxiv.org/abs/2005.11401',
        authorOrOrg: 'Lewis et al. (Meta AI / UCL)',
        year: '2020',
        tier: 'primary',
        verified: true,
        notes: 'Foundational RAG paper introducing parametric + non-parametric memory.',
      },
      {
        title: 'RAG Overview & Best Practices',
        url: 'https://platform.openai.com/docs/guides/retrieval',
        authorOrOrg: 'Official Platform Docs',
        year: '2025',
        tier: 'docs',
        verified: true,
        notes: 'Practical guidance on chunking, grounding, and citation formatting.',
      },
    ],
  },
  {
    slug: 'transformers',
    topic: 'Transformer Attention Mechanism',
    subtitle: 'How AI figures out which words in a sentence actually matter to each other',
    category: 'architecture',
    recommendedMethod: 'analogy',
    oneSentenceTruth: 'Self-attention lets every word dynamically weigh every other word in the sentence to lock in meaning from context.',
    mentalModel: 'Context Spotlight: Meaning isn’t stored in a word alone—it’s built from its relationships.',
    visualMetaphor: 'A room of detectives drawing glowing yarn strings between clues on a corkboard.',
    rememberThis: 'Attention turns a list of isolated words into a web of context.',
    avoidThinking: 'It does not read strictly left-to-right like a human squinting through a keyhole.',
    inScope: ['Why context resolves ambiguity', 'Query/Key/Value intuition', 'Parallel processing win'],
    outOfScope: ['Softmax derivatives', 'Rotary positional embeddings (RoPE) math', 'Multi-head matrix dims'],
    prerequisites: ['Knowing that AI processes words as tokens'],
    hook: 'Look at the word “bank” in two sentences: “sit by the bank” versus “rob the bank.” You know what it means instantly—how does an AI?',
    core: 'Transformer attention acts like a smart spotlight. Instead of memorizing one fixed meaning per word, it lets every word glance across the whole sentence and borrow context from the words that matter most.',
    mechanism: 'Inside attention, each token plays three tiny roles. A Query asks what context it needs. Every word holds a Key describing what it offers. Matching Queries and Keys produce attention weights, which blend each word’s Value into a sharper, context-aware representation.',
    example: 'Take “The animal didn’t cross the street because it was too tired.” When processing “it,” attention shines brightly on “animal”—not “street”—because tired things are animals.',
    limit: 'Here is the hidden cost: classic self-attention compares every word to every other word. Doubling sentence length roughly quadruples those comparisons, which is why very long contexts cost more compute.',
    takeaway: 'So remember: attention is how AI stops reading words in isolation and starts connecting clues across the entire sentence.',
    visuals: {
      hook: {
        visualCue: 'The word “bank” sits center frame while river ripples appear on the left and a vault appears on the right.',
        altText: 'Visual showing the word bank switching meaning between a riverbank and a financial vault.',
        onScreenText: 'Same Word. Different Meaning.',
      },
      core: {
        visualCue: 'Stage spotlights sweep from “it” across a sentence line, glowing brightest on “animal.”',
        altText: 'Animated spotlight connecting the pronoun it to the noun animal in a sentence.',
        onScreenText: 'Attention = Context Spotlight',
      },
      mechanism: {
        visualCue: 'Three crisp icons per token: Magnifying Glass (Query), Tag (Key), Payload Box (Value) linking with thickness bars.',
        altText: 'Diagram labeling Query as what I look for, Key as what I offer, and Value as what I pass along.',
        onScreenText: 'Query × Key → Weight × Value',
      },
      example: {
        visualCue: 'Heatmap arc connects “it” heavily to “animal” (82%) and faintly to “street” (9%).',
        altText: 'Sentence heatmap showing strong attention line from it to animal.',
        onScreenText: '“it” → “animal” (High Weight)',
      },
      limit: {
        visualCue: 'An n×n grid rapidly expands from 4×4 to 8×8 squares, turning amber as compute cost jumps.',
        altText: 'Grid illustrating quadratic growth in pairwise comparisons as sequence length doubles.',
        onScreenText: '2× Length ≈ 4× Comparisons',
      },
      takeaway: {
        visualCue: 'Tokens snap together into a glowing constellation labeled “Context Graph.”',
        altText: 'Tokens connected in a constellation representing contextual meaning.',
        onScreenText: 'Words Borrow Meaning From Neighbors',
      },
    },
    sources: [
      {
        title: 'Attention Is All You Need',
        url: 'https://arxiv.org/abs/1706.03762',
        authorOrOrg: 'Vaswani et al. (Google Brain / Research)',
        year: '2017',
        tier: 'primary',
        verified: true,
        notes: 'Original Transformer paper defining scaled dot-product self-attention.',
      },
      {
        title: 'The Illustrated Transformer',
        url: 'https://jalammar.github.io/illustrated-transformer/',
        authorOrOrg: 'Jay Alammar',
        year: '2018',
        tier: 'secondary',
        verified: true,
        notes: 'Visual intuition for Query, Key, Value vectors and pronoun resolution.',
      },
    ],
  },
  {
    slug: 'hallucinations',
    topic: 'AI Hallucinations',
    subtitle: 'Why smart language models sometimes invent fluent, false facts',
    category: 'safety',
    recommendedMethod: 'socratic',
    oneSentenceTruth: 'LLMs predict plausible next tokens rather than verifying real-world truth, so fluent guesses look identical to verified facts.',
    mentalModel: 'Plausibility Engine ≠ Truth Database',
    visualMetaphor: 'An improv actor who never pauses to say “I don’t know.”',
    rememberThis: 'Confidence in tone is a style feature, not proof of accuracy.',
    avoidThinking: 'The model is not lying or deceiving on purpose—it has no awareness of truth.',
    inScope: ['Token prediction objective', 'Training gaps & missing grounding', 'Practical mitigation habits'],
    outOfScope: ['RLHF optimization math', 'Mechanistic interpretability circuits'],
    prerequisites: ['Knowing AI generates text word-by-word'],
    hook: 'If an AI has read most of the internet, why does it still invent fake court cases and nonexistent books with total confidence?',
    core: 'Because a language model is not a fact database—it is a pattern-prediction engine. Its core job is picking the most plausible next word, not checking whether a claim is actually true.',
    mechanism: 'Two forces collide. First, during training the model is rewarded for completing sentences smoothly, rarely for saying “I don’t know.” Second, when you ask about an obscure fact, it blends nearby patterns into a sentence that sounds right grammatically—even when the citation is fabricated.',
    example: 'Ask for a rare 1998 physics paper you half-remember. The model knows real author names, real journal phrasing, and plausible titles, so it stitches a believable citation out of thin air.',
    limit: 'Can we train hallucinations down to zero? Not completely with pure next-token prediction. Even the strongest models still slip when forced to recall narrow facts without live sources.',
    takeaway: 'Treat AI like a fast draft partner, not an encyclopedia—verify high-stakes facts with retrieval, tools, or primary sources.',
    visuals: {
      hook: {
        visualCue: 'A polished legal brief pops up; a magnifying glass highlights a fake citation stamped “NOT FOUND.”',
        altText: 'Legal brief illustration with a magnifying glass revealing a nonexistent citation.',
        onScreenText: 'Fluent ≠ True',
      },
      core: {
        visualCue: 'Scale comparing “Sounds Plausible” (glowing green) vs “Verified Fact” (empty checkbox).',
        altText: 'Balance scale contrasting plausibility with factual verification.',
        onScreenText: 'Next-Token Odds ≠ Fact Check',
      },
      mechanism: {
        visualCue: 'Puzzle pieces labeled “Real Author,” “Real Journal,” and “Guessed Year” snap into a convincing fake card.',
        altText: 'Three separate pattern pieces combining into one fabricated citation card.',
        onScreenText: 'Pattern Blending Creates Fiction',
      },
      example: {
        visualCue: 'Fake paper citation typed out live, then cross-referenced against a search index returning zero hits.',
        altText: 'Simulated fabricated paper citation returning zero matches in a database search.',
        onScreenText: '0 Matches · 100% Confident Tone',
      },
      limit: {
        visualCue: 'Guardrail sliders lower error rate significantly but never hit absolute 0.0%.',
        altText: 'Meter showing hallucination rate shrinking with grounding while staying above zero.',
        onScreenText: 'Lower Risk ≠ Zero Risk',
      },
      takeaway: {
        visualCue: 'Checklist of 3 shields: Ground with RAG · Verify Links · Keep Humans in Loop.',
        altText: 'Three mitigation badges reading Ground with RAG, Verify Links, and Human Review.',
        onScreenText: 'Draft With AI. Verify With Sources.',
      },
    },
    sources: [
      {
        title: 'A Survey on Hallucination in Large Language Models',
        url: 'https://arxiv.org/abs/2311.05232',
        authorOrOrg: 'Huang et al.',
        year: '2023',
        tier: 'peer-reviewed',
        verified: true,
        notes: 'Categorizes faithfulness vs factuality hallucinations and mitigation strategies.',
      },
    ],
  },
  {
    slug: 'rag-vs-finetuning',
    topic: 'RAG vs. Fine-Tuning',
    subtitle: 'Choosing between changing what an AI knows and how it behaves',
    category: 'product',
    recommendedMethod: 'compare-contrast',
    oneSentenceTruth: 'Use RAG to supply changing facts and citations; use fine-tuning to shape tone, format, or specialized task behavior.',
    mentalModel: 'RAG = New Reference Books · Fine-Tuning = Specialized Coaching',
    visualMetaphor: 'Giving a doctor the latest journal (RAG) versus sending them to a surgical residency (Fine-Tuning).',
    rememberThis: 'Start with prompting, add RAG for facts, fine-tune only for repeatable behavior.',
    avoidThinking: 'Fine-tuning is not a reliable database for storing exact, changing company facts.',
    inScope: ['Decision criteria (freshness, citations, style, cost)', 'Hybrid pattern'],
    outOfScope: ['LoRA rank tuning', 'GPU cluster sizing'],
    prerequisites: ['Basic familiarity with LLM prompting'],
    hook: 'Should your team build RAG or fine-tune a model? Picking the wrong one can burn months and still give you wrong answers.',
    core: 'Here is the cleanest split: RAG changes what the model can look up right now. Fine-tuning changes how the model thinks, formats, and responds.',
    mechanism: 'Compare them on three tests. Freshness: RAG updates in seconds when a doc changes; fine-tuning requires a new training run. Citations: RAG quotes exact source lines; fine-tuning blends knowledge into weights. Consistency: fine-tuning wins when you need strict JSON, niche tone, or lower prompt tokens at scale.',
    example: 'Building a legal Q&A bot over changing tax laws? Use RAG. Teaching a smaller model to rewrite clinical notes into crisp hospital templates every time? Fine-tune it.',
    limit: 'Teams often treat them as opposites. In production, the strongest systems combine both—fine-tuned to follow your exact reasoning format, grounded with RAG for live evidence.',
    takeaway: 'Remember: facts go in RAG, habits go in fine-tuning—and start with a great prompt first.',
    visuals: {
      hook: {
        visualCue: 'Fork in the road signpost labeled “RAG” and “Fine-Tune” with a stopwatch ticking.',
        altText: 'Road fork signpost contrasting RAG and Fine-Tuning paths.',
        onScreenText: 'Wrong Path = Wasted Months',
      },
      core: {
        visualCue: 'Two cards: Bookshelf icon (“RAG: Knowledge”) vs Coach whistle icon (“Fine-Tune: Behavior”).',
        altText: 'Comparison cards showing RAG as Knowledge and Fine-Tuning as Behavior.',
        onScreenText: 'RAG = Facts  |  Fine-Tune = Habits',
      },
      mechanism: {
        visualCue: 'Crisp 3-row matrix comparing Freshness, Citations, and Format Consistency with green checkmarks.',
        altText: 'Comparison table across freshness, citations, and consistency criteria.',
        onScreenText: 'Freshness · Proof · Format',
      },
      example: {
        visualCue: 'Tax law folder flows into RAG; clinic template cards flow into Fine-Tuning.',
        altText: 'Two real-world examples mapping tax laws to RAG and note templates to fine-tuning.',
        onScreenText: 'Tax Bot → RAG  |  Note Style → FT',
      },
      limit: {
        visualCue: 'Both icons slide together into a glowing “Hybrid Stack” box.',
        altText: 'Diagram merging RAG and Fine-Tuning into a hybrid production architecture.',
        onScreenText: 'Best Apps Often Combine Both',
      },
      takeaway: {
        visualCue: '3-step ladder: 1. Prompt → 2. RAG → 3. Fine-Tune.',
        altText: 'Decision ladder starting with Prompt, then RAG, then Fine-Tune.',
        onScreenText: 'Prompt → RAG → Fine-Tune',
      },
    },
    sources: [
      {
        title: 'Prompt Engineering, RAG, and Fine-Tuning Guide',
        url: 'https://learn.microsoft.com/en-us/azure/ai-services/openai/',
        authorOrOrg: 'Microsoft Learn Documentation',
        year: '2025',
        tier: 'docs',
        verified: true,
        notes: 'Enterprise decision framework comparing optimization approaches.',
      },
    ],
  },
  {
    slug: 'embeddings',
    topic: 'Vector Embeddings & Semantic Search',
    subtitle: 'How AI turns words, images, and ideas into coordinates of meaning',
    category: 'theory',
    recommendedMethod: 'walkthrough',
    oneSentenceTruth: 'Embeddings convert messy text into lists of numbers where similar meanings live physically close together.',
    mentalModel: 'A GPS Map of Meaning',
    visualMetaphor: 'A giant library where books are shelved by vibe and topic—not alphabetically.',
    rememberThis: 'Distance in embedding space equals similarity in meaning.',
    avoidThinking: 'Keyword search matches letters; embeddings match intent—even with zero shared words.',
    inScope: ['Coordinates of meaning', 'Cosine similarity intuition', 'Semantic search walkthrough'],
    outOfScope: ['Contrastive loss equations', 'Quantization / PQ compression'],
    prerequisites: ['Basic X/Y graph intuition'],
    hook: 'Search a classic app for “fix leaky faucet” and it misses a guide titled “repair dripping tap.” How do AI apps instantly know those mean the same thing?',
    core: 'They use embeddings—a way of turning meaning into map coordinates. Concepts with similar intent land right next to each other, even when the words are completely different.',
    mechanism: 'Watch one sentence flow through. First, an embedding model reads the text and outputs hundreds of numbers representing traits like topic, tone, and action. Second, every stored note gets plotted in that same high-dimensional space. Third, searching simply finds the nearest neighbor dots.',
    example: 'On our map, “king” sits close to “queen,” and “leaky faucet” parks right beside “dripping tap”—far away from “chocolate cake recipe.”',
    limit: 'The trade-off? Embeddings blur exact codes and rare IDs. If someone searches SKU “XJ-409-B,” classic keyword search still beats pure semantic distance—so real apps blend both.',
    takeaway: 'Think of embeddings as GPS coordinates for ideas: closer points mean closer meaning.',
    visuals: {
      hook: {
        visualCue: '“Leaky faucet” and “dripping tap” fail to match letters, then glow as a semantic match.',
        altText: 'Comparison showing zero matching keywords yet strong semantic equivalence.',
        onScreenText: '0 Shared Words. Same Intent.',
      },
      core: {
        visualCue: 'Words float onto a 2D map clustering into colorful neighborhoods: Pets, Food, Plumbing.',
        altText: 'Scatter map plotting related phrases near one another by meaning.',
        onScreenText: 'GPS Coordinates for Ideas',
      },
      mechanism: {
        visualCue: 'Sentence enters encoder box → outputs vector `[0.12, -0.84, 0.45...]` → lands near top-3 dots.',
        altText: 'Pipeline showing text encoded into a number vector and matched to nearest neighbors.',
        onScreenText: 'Text → Numbers → Nearest Dots',
      },
      example: {
        visualCue: 'Measuring tape snaps between “faucet” and “tap” (0.91 similarity) vs “cake” (0.08).',
        altText: 'Similarity meter comparing dripping tap at 0.91 versus cake recipe at 0.08.',
        onScreenText: 'Similar = Close  |  Unrelated = Far',
      },
      limit: {
        visualCue: 'Exact SKU “XJ-409-B” highlights why hybrid BM25 + vector search wins.',
        altText: 'Badge contrasting exact ID keyword search with semantic vector search.',
        onScreenText: 'Use Hybrid Search for Exact IDs',
      },
      takeaway: {
        visualCue: 'Glowing map pin drops cleanly with caption “Meaning = Geometry.”',
        altText: 'Map pin graphic summarizing that meaning is represented geometrically.',
        onScreenText: 'Distance = Meaning Difference',
      },
    },
    sources: [
      {
        title: 'Efficient Estimation of Word Representations in Vector Space',
        url: 'https://arxiv.org/abs/1301.3781',
        authorOrOrg: 'Mikolov et al. (Google)',
        year: '2013',
        tier: 'primary',
        verified: true,
        notes: 'Classic Word2Vec paper demonstrating semantic geometry in vector space.',
      },
    ],
  },
];

export const SAMPLE_TOPICS = CURATED_TOPICS.map((t) => ({
  slug: t.slug,
  topic: t.topic,
  category: t.category,
}));
