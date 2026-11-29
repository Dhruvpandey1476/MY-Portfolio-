import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
import Chatbot from './components/Chatbot';
import Contact from './components/Contact';
import { createHeroGraph } from './lib/heroGraph.js';
import { LINKS, PROJECTS, SKILLS, EXPERIENCE, ACHIEVEMENTS, CERTS } from './portfolio-data.js';

const Icon = ({ name, size = 18 }) => {
  const paths = {
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></>,
    moon: <path d="M20.9 13A8.5 8.5 0 0 1 11 3.1 8.5 8.5 0 1 0 20.9 13Z"/>,
    external: <><path d="M7 17 17 7M7 7h10v10"/></>,
    github: <><path d="M9 19c-4 1-4-2-5-2m10 4v-3.1a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-6A4.7 4.7 0 0 0 17.4 6 4.4 4.4 0 0 0 17.3 3S16.3 2.7 14 4.3a11 11 0 0 0-6 0C5.7 2.7 4.7 3 4.7 3A4.4 4.4 0 0 0 4.6 6a4.7 4.7 0 0 0-1.3 3.6c0 4.7 2.8 5.7 5.5 6A3 3 0 0 0 8 17.9V21"/></>,
    menu: <path d="M4 8h16M4 16h16"/>,
    close: <path d="m5 5 14 14M19 5 5 19"/>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
};

const ART = [
  { short: 'AGENT / GRAPH', big: 'Knowledge\ngraphs.', note: 'MULTI-HOP REASONING', figure: 'graph' },
  { short: 'RETRIEVAL / LAB', big: 'Answers from\ndocuments.', note: 'RETRIEVE  /  GRADE  /  REFINE', figure: 'documents' },
  { short: 'FINANCIAL / INTELLIGENCE', big: 'AI for\npersonal finance.', note: 'MULTI-AGENT FINANCE', figure: 'finance' },
  { short: 'GRAPH / OPTIMIZATION', big: 'Efficient\nGraphRAG.', note: '51% FEWER TOKENS ON SP100 FILINGS', figure: 'signal' },
  { short: 'CODE / REVIEW', big: 'Review with\ncontext.', note: 'PYTHON AST / AI REVIEW', figure: 'codesight' },
  { short: 'CREDIT / INTELLIGENCE', big: 'Explainable\ncredit scoring.', note: 'EXPLAINABLE BY DESIGN', figure: 'credit' },
  { short: 'SAFETY / SYSTEMS', big: 'Real-time\nsafety alerts.', note: 'SAFETY IN REAL TIME', figure: 'safety' },
  { short: 'ATTENTION / VISION', big: 'Attention\nmonitoring.', note: 'REAL-TIME ATTENTION', figure: 'focus' },
  { short: 'HEALTH / AI', big: 'Multimodal\nhealth triage.', note: 'MULTIMODAL TRIAGE', figure: 'health' },
];
function ProjectArtwork({ index }) {
  const art = ART[index];
  return <div className={`artwork artwork-${index + 1}`} aria-hidden="true">{index === 4 && <img className="codesight-art-image" src="/projects/codesight.png" alt="" loading="lazy" />}<div className="artwork-top"><span>{art.short}</span><span>DP / {String(index + 1).padStart(2, '0')}</span></div><div className="artwork-headline">{art.big.split('\n').map((line, i) => <span key={i}>{line}<br/></span>)}</div><div className={`artwork-figure figure-${art.figure}`}><i/><i/><i/><i/><i/><i/></div><div className="artwork-bottom"><span>{art.note}</span><span>↗</span></div></div>;
}

const RETRIEVAL_VIEWS = {
  tree: { label: 'Hierarchical', header: 'DOCUMENT HIERARCHY', live: 'QUERY TO CONTEXT', footer: 'FOLLOW DOCUMENT BRANCHES', source: 'USED AT VE-LYRA LABS' },
  graph: { label: 'GraphRAG', header: 'KNOWLEDGE GRAPH', live: 'MULTI-HOP RETRIEVAL', footer: 'FOLLOW ENTITY RELATIONSHIPS', source: 'USED IN TOKENNINJA' },
  agentic: { label: 'Agentic', header: 'AGENTIC RAG', live: 'PLAN · RETRIEVE · VERIFY', footer: 'THE AGENT CHOOSES EACH RETRIEVAL STEP', source: 'USED IN AGENTNINJA' },
  corrective: { label: 'Self-corrective', header: 'SELF-CORRECTIVE RAG', live: 'GRADE · REWRITE · RETRY', footer: 'RETRIES WHEN RETRIEVAL MISSES', source: 'USED IN SELF-CORRECTIVE RAG' },
};

const Box = ({ x, y, w = 90, h = 36, label, className = 'graph-node' }) => <g className={className}><rect x={x} y={y} width={w} height={h} rx="9"/><text x={x + w / 2} y={y + h / 2 + 4}>{label}</text></g>;

// Agentic RAG: an agent plans each hop, calls retrieval tools, then verifies before answering.
function AgenticGraph() {
  return <svg className="traversal-graph agentic-graph" viewBox="0 0 540 330" role="img" aria-labelledby="agentic-title agentic-desc">
    <title id="agentic-title">Illustration of agentic retrieval</title>
    <desc id="agentic-desc">A query goes to an agent, which retrieves from a knowledge graph and then from documents, verifies the gathered context, and produces an answer. This is a conceptual illustration.</desc>
    <g className="graph-edges"><path d="M110 165 H175 M230 140 V78 M230 190 V252 M285 165 H330 M410 165 H440"/></g>
    <g className="ag-route"><path className="ag-route-a" d="M110 165 H230 V78"/><path className="ag-route-b" d="M230 165 V252"/><path className="ag-route-c" d="M285 165 H440"/></g>
    <Box x={20} y={147} label="QUERY" className="graph-node graph-query"/>
    <g className="graph-node ag-agent"><rect x="175" y="140" width="110" height="50" rx="11"/><text x="230" y="163">AGENT</text><text className="ag-sub" x="230" y="178">PLAN · DECIDE</text></g>
    <Box x={185} y={42} label="GRAPH" className="graph-node ag-graph"/>
    <Box x={185} y={252} label="DOCS" className="graph-node ag-docs"/>
    <Box x={330} y={147} w={80} label="VERIFY" className="graph-node ag-verify"/>
    <Box x={440} y={147} w={80} label="ANSWER" className="graph-result ag-answer"/>
    <circle className="graph-particle ag-particle" r="4"/>
  </svg>;
}

// Self-corrective RAG: retrieval is graded; a miss rewrites the query and retries before generating.
function CorrectiveGraph() {
  return <svg className="traversal-graph corrective-graph" viewBox="0 0 540 330" role="img" aria-labelledby="corrective-title corrective-desc">
    <title id="corrective-title">Illustration of self-corrective retrieval</title>
    <desc id="corrective-desc">A query is retrieved and graded. The first grade misses, so the query is rewritten and retrieved again. The second grade passes, an answer is generated, and it is checked for groundedness. This is a conceptual illustration.</desc>
    <g className="graph-edges"><path d="M110 120 H145 M235 120 H270 M360 120 H395 M315 138 V240 H297 M207 240 H190 V138 M440 138 V222"/></g>
    <g className="sc-route"><path className="sc-route-miss" d="M315 138 V240 H297"/><path className="sc-route-retry" d="M207 240 H190 V138"/><path className="sc-route-pass" d="M360 120 H395"/><path className="sc-route-end" d="M440 138 V222"/></g>
    <text className="sc-tag sc-tag-miss" x="342" y="196">MISS</text>
    <text className="sc-tag sc-tag-pass" x="377" y="94">PASS</text>
    <Box x={20} y={102} label="QUERY" className="graph-node graph-query"/>
    <Box x={145} y={102} label="RETRIEVE" className="graph-node sc-retrieve"/>
    <Box x={270} y={102} label="GRADE" className="graph-node sc-grade"/>
    <Box x={395} y={102} label="GENERATE" className="graph-node sc-generate"/>
    <Box x={207} y={222} label="REWRITE" className="graph-node sc-rewrite"/>
    <Box x={395} y={222} label="GROUNDED" className="graph-result sc-grounded"/>
    <circle className="graph-particle sc-particle" r="4"/>
  </svg>;
}

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('portfolio-theme') || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  const [menu, setMenu] = useState(false);
  const [retrievalView, setRetrievalView] = useState('tree');
  const reducedMotion = useReducedMotion();
  const projectsRef = useRef(null);
  const progressRef = useRef(null);
  const heroRef = useRef(null);
  const graphRef = useRef(null);
  const moveHero = (event) => {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    gsap.to(event.currentTarget, { '--pointer-x': `${x * 18}px`, '--pointer-y': `${y * 18}px`, duration: 0.8, ease: 'power3.out', overwrite: true });
  };
  const resetHero = () => {
    if (heroRef.current) gsap.to(heroRef.current, { '--pointer-x': '0px', '--pointer-y': '0px', duration: 0.9, ease: 'power3.out', overwrite: true });
  };
  const scrollProjects = (direction) => { const el = projectsRef.current; if (el) el.scrollBy({ left: direction * (el.querySelector('.project-card')?.offsetWidth + 24 || 400), behavior: 'smooth' }); };
  useEffect(() => createHeroGraph(graphRef.current, { reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches, labels: true, caption: false, density: 15000, maxNodes: 90 }), []);
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('portfolio-theme', theme); }, [theme]);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      const range = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${range > 0 ? window.scrollY / range : 0})`;
      if (!reduced.matches) document.documentElement.style.setProperty('--hero-shift', `${Math.min(window.scrollY * 0.12, 70)}px`);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); document.documentElement.style.removeProperty('--hero-shift'); };
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (reducedMotion) return undefined;
    const context = gsap.context(() => {
      gsap.utils.toArray('.motion-section').forEach((section) => {
        gsap.from(section.querySelectorAll('.motion-piece'), {
          y: 48, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out',
          scrollTrigger: { trigger: section, start: 'top 78%', once: true },
        });
      });
      const heroExit = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8 } });
      heroExit.to('.hero-copy', { yPercent: -14, opacity: 0.3, ease: 'none' }, 0)
        .to('.portrait-motion', { scale: 0.91, rotate: 2, ease: 'none' }, 0)
        .to('.hero-name-backdrop', { xPercent: -18, ease: 'none' }, 0);
      gsap.fromTo('.project-intro-line', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '#projects', start: 'top 80%', end: 'top 25%', scrub: 0.6 } });
      gsap.fromTo('.about-metrics > div', { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: 'power2.out', scrollTrigger: { trigger: '.about-metrics', start: 'top 88%', once: true } });
      gsap.fromTo('.experience-item', { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, stagger: 0.09, ease: 'power3.out', scrollTrigger: { trigger: '.experience-list', start: 'top 78%', once: true } });
      const awardsIn = { trigger: '.award-stack', start: 'top 80%', once: true };
      gsap.from('.award-card', { y: 40, opacity: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out', scrollTrigger: awardsIn });
      gsap.fromTo('.award-card', { '--line': 0 }, { '--line': 1, duration: 1, stagger: 0.12, delay: 0.3, ease: 'power3.inOut', scrollTrigger: awardsIn });
      gsap.fromTo('.skill-group', { y: 25, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.skills-panel', start: 'top 78%', once: true } });
      gsap.fromTo('.contact-form-card', { y: 60, rotate: 1.5 }, { y: 0, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.contact-section', start: 'top bottom', end: 'top 35%', scrub: 0.8 } });
      gsap.fromTo('.systems-graphic', { y: 55, rotate: 2 }, { y: 0, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.systems-section', start: 'top bottom', end: 'top 25%', scrub: 1 } });
      gsap.fromTo('.project-intro-line', { opacity: 0.35 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: '#projects', start: 'top bottom', end: 'top 25%', scrub: true } });
    });
    return () => context.revert();
  }, [reducedMotion]);
  const nav = [['Work', '#projects'], ['About', '#about'], ['Experience', '#experience'], ['Contact', '#contact']];
  return <>
    <header className="header"><div className="reading-progress" ref={progressRef} aria-hidden="true"/><div className="nav-shell"><a className="brand" href="#top" aria-label="Dhruv Pandey home"><span className="brand-mark">d<span>.</span></span><span>Dhruv Pandey</span></a><nav className={menu ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">{nav.map(([label, href]) => <a key={href} href={href} onClick={() => setMenu(false)}>{label}</a>)}</nav><div className="nav-actions"><button className="icon-button theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}><Icon name={theme === 'dark' ? 'sun' : 'moon'}/></button><a className="nav-contact" href="#contact">Let’s talk <span>↗</span></a><button className="icon-button menu-button" onClick={() => setMenu(!menu)} aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu}><Icon name={menu ? 'close' : 'menu'}/></button></div></div></header>
    <main id="top">
      <section className="hero section-wrap" ref={heroRef} onPointerMove={moveHero} onPointerLeave={resetHero}><div className="hero-grid" aria-hidden="true"/><canvas className="hero-graph" ref={graphRef} aria-hidden="true"/><div className="hero-name-backdrop" aria-hidden="true">DHRUV PANDEY</div><div className="hero-crosshair crosshair-one" aria-hidden="true">+</div><div className="hero-crosshair crosshair-two" aria-hidden="true">+</div><svg className="hero-paths" viewBox="0 0 600 600" aria-hidden="true"><path d="M80 490 C 150 420, 120 320, 220 280 S 370 250, 480 100"/><path d="M80 490 C 205 500, 260 410, 320 360 S 430 270, 520 310"/><circle cx="80" cy="490" r="5"/><circle cx="220" cy="280" r="5"/><circle cx="320" cy="360" r="5"/><circle cx="480" cy="100" r="5"/><circle cx="520" cy="310" r="5"/></svg><div className="hero-glow" aria-hidden="true"/><div className="hero-side-note" aria-hidden="true">GENERATIVE AI / AGENTIC SYSTEMS / RAG</div><div className="hero-copy"><div className="eyebrow hero-enter"><span className="status-dot"/> DHRUV PANDEY · GENERATIVE AI ENGINEER</div><h1 className="hero-title-motion"><span className="title-line"><span>Building AI</span></span><span className="title-line title-accent"><span>that works</span></span><span className="title-line title-accent"><span>with knowledge.</span></span></h1><p className="hero-description hero-enter delay-two">I’m Dhruv. I build LLM-powered agents and RAG systems, drawing on machine learning, deep learning, and NLP to solve real-world problems.</p><div className="hero-buttons hero-enter delay-three"><a className="button button-primary" href="#projects">Explore my work <span>↗</span></a><a className="button button-outline" href="/Dhruv_Pandey_Resume_GenAI_Agentic_v4.pdf" target="_blank" rel="noreferrer">View resume <Icon name="external" size={16}/></a></div><div className="hero-bottom hero-enter delay-three"><div className="avatar-stack"><span>DP</span><span className="avatar-orbit">AI</span></div><p>B.Tech Computer Science<br/><strong>ABES Institute of Technology</strong></p></div></div><div className="hero-portrait hero-enter delay-two"><div className="portrait-motion"><div className="portrait-frame"><img src="/dhruv3.png" alt="Portrait of Dhruv Pandey" /><div className="portrait-shade"/><div className="portrait-caption"><span>BASED IN GHAZIABAD, INDIA</span><span>GEN AI / AGENTIC SYSTEMS</span></div></div><div className="portrait-label"><span>DHRUV PANDEY</span><strong>RAG &<br/>AI agents.</strong></div><div className="portrait-stamp" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M7.2 6.2 16.8 6.8M6.2 8.1l4.6 7.8M17.9 9.1 13.2 16"/><circle cx="5" cy="6" r="2.2"/><circle cx="19" cy="7" r="2.2"/><circle cx="12" cy="18" r="2.2"/></svg></div></div></div><div className="hero-scroll">SCROLL TO EXPLORE <span>↓</span></div><div className="hero-index" aria-hidden="true"><span>PORTFOLIO</span><span>2026</span></div></section>
      <div className="ticker" aria-hidden="true"><div className="ticker-track">{[0,1].map(i => <span key={i}>AGENTIC AI <b>/</b> GENERATIVE AI <b>/</b> GRAPH RAG <b>/</b> MULTI-AGENT SYSTEMS <b>/</b> DOCUMENT RETRIEVAL <b>/</b> MACHINE LEARNING <b>/</b> DEEP LEARNING <b>/</b> NLP & LLMs <b>/</b> </span>)}</div></div>
      <section className="systems-section motion-section" aria-labelledby="systems-heading"><div className="section-wrap systems-layout"><div className="systems-copy"><p className="eyebrow motion-piece"><span className="tiny-star"/> HOW I BUILD</p><h2 className="motion-piece" id="systems-heading">Finding the<br/><em>right context.</em></h2><p className="motion-piece">From knowledge graphs and document hierarchies to agents that check and correct their own retrieval, I build systems that find the right context for grounded answers.</p><div className="systems-steps motion-piece"><span>GRAPH RAG</span><span>HIERARCHICAL RETRIEVAL</span><span>AGENTIC RAG</span><span>SELF-CORRECTIVE RAG</span></div></div><div className="systems-graphic motion-piece traversal-card"><div className="systems-grid"/><div className="radar-sweep" aria-hidden="true"/><div className="retrieval-switch" role="group" aria-label="Choose retrieval illustration">{Object.entries(RETRIEVAL_VIEWS).map(([key, view]) => <button key={key} type="button" aria-pressed={retrievalView === key} onClick={() => setRetrievalView(key)}>{view.label}</button>)}</div><div className="traversal-header"><span>{RETRIEVAL_VIEWS[retrievalView].header}</span><span className="traversal-live"><i/> {RETRIEVAL_VIEWS[retrievalView].live}</span></div>{retrievalView === 'tree' ? (<svg className="traversal-graph" viewBox="0 0 540 330" role="img" aria-labelledby="graph-title graph-desc"><title id="graph-title">Illustration of hierarchical retrieval</title><desc id="graph-desc">A query traverses a hierarchy of document topics, selects a branch, and retrieves relevant context. This is a conceptual illustration.</desc><g className="graph-edges"><path d="M270 65 V96 M110 125 V96 H430 V125"/><path d="M110 165 V198 M55 228 V198 H165 V228"/><path d="M270 165 V198 M215 228 V198 H325 V228"/><path d="M430 165 V198 M375 228 V198 H485 V228"/></g><g className="graph-route"><path className="route-one" d="M270 65 V96 H270 V125"/><path className="route-two" d="M270 165 V198 H325 V228"/></g><g className="graph-node graph-query"><rect x="215" y="25" width="110" height="40" rx="10"/><text x="270" y="50">QUERY</text></g><g className="graph-node"><rect x="65" y="125" width="90" height="40" rx="10"/><text x="110" y="150">TOPIC A</text></g><g className="graph-node graph-selected"><rect x="225" y="125" width="90" height="40" rx="10"/><text x="270" y="150">TOPIC B</text></g><g className="graph-node"><rect x="385" y="125" width="90" height="40" rx="10"/><text x="430" y="150">TOPIC C</text></g><g className="graph-leaves"><circle cx="55" cy="240" r="9"/><circle cx="165" cy="240" r="9"/><circle cx="215" cy="240" r="9"/><circle cx="375" cy="240" r="9"/><circle cx="485" cy="240" r="9"/></g><g className="graph-result"><rect x="280" y="225" width="90" height="36" rx="9"/><text x="325" y="248">CONTEXT</text></g><circle className="graph-particle particle-one" r="4"/><circle className="graph-particle particle-two" r="4"/></svg>) : retrievalView === 'agentic' ? <AgenticGraph/> : retrievalView === 'corrective' ? <CorrectiveGraph/> : (<svg className="traversal-graph network-graph" viewBox="0 0 540 330" role="img" aria-labelledby="network-title network-desc"><title id="network-title">Illustration of GraphRAG retrieval</title><desc id="network-desc">A query follows relationships across connected entities to gather context through multiple hops. This is a conceptual illustration.</desc><g className="network-edges"><path d="M82 160 L177 91 L276 162 L398 90 L470 165 L366 242 L276 162 L164 245 L82 160"/><path d="M177 91 L398 90 M164 245 L366 242 M177 91 L164 245 M398 90 L366 242 M82 160 L276 162 M276 162 L470 165"/></g><g className="network-route"><path className="network-route-a" d="M82 160 L177 91"/><path className="network-route-b" d="M177 91 L276 162"/><path className="network-route-c" d="M276 162 L366 242"/></g><g className="network-node network-start"><circle cx="82" cy="160" r="27"/><text x="82" y="164">QUERY</text></g><g className="network-node network-hop-one"><circle cx="177" cy="91" r="27"/><text x="177" y="95">ENTITY</text></g><g className="network-node network-hop-two"><circle cx="276" cy="162" r="29"/><text x="276" y="166">ENTITY</text></g><g className="network-node"><circle cx="398" cy="90" r="23"/><text x="398" y="94">ENTITY</text></g><g className="network-node"><circle cx="470" cy="165" r="23"/><text x="470" y="169">ENTITY</text></g><g className="network-node"><circle cx="164" cy="245" r="23"/><text x="164" y="249">ENTITY</text></g><g className="network-node network-target"><circle cx="366" cy="242" r="31"/><text x="366" y="246">CONTEXT</text></g><circle className="network-particle" r="4"/></svg>)}<div className="traversal-footer"><span>{RETRIEVAL_VIEWS[retrievalView].footer}</span><span>{RETRIEVAL_VIEWS[retrievalView].source}</span></div></div></div></section>
      <section id="projects" className="section-wrap section-pad"><div className="section-heading reveal"><div><p className="eyebrow"><span className="tiny-star"/> SELECTED WORK</p><h2>Selected <em>projects.</em></h2></div><p>Explore agentic AI and retrieval projects alongside machine learning, NLP, and computer vision systems.</p></div><div className="project-intro-line" aria-hidden="true"/><div className="gallery-controls"><span>SWIPE OR SCROLL TO EXPLORE <span aria-hidden="true">↔</span></span><div><button type="button" onClick={() => scrollProjects(-1)} aria-label="Previous projects">←</button><button type="button" onClick={() => scrollProjects(1)} aria-label="Next projects">→</button></div></div><div className="projects-grid" ref={projectsRef} tabIndex="0" aria-label="Projects, scroll horizontally">{PROJECTS.map((project, i) => <motion.article className={`project-card project-${i + 1}`} key={project.name} whileHover={reducedMotion ? undefined : { y: -7 }} transition={{ type: "spring", stiffness: 240, damping: 24 }}><a className="project-visual project-visual-link" href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.name} on GitHub`}><ProjectArtwork index={i} /><span className="project-category">{project.type}</span><span className="project-link"><Icon name="external"/></span></a><div className="project-info"><div className="project-title-row"><h3><a href={project.github} target="_blank" rel="noopener noreferrer">{project.name}</a></h3><Icon name="external"/></div><p>{project.desc}</p><div className="tags">{project.stack.slice(0, 4).map(tag => <span key={tag.t}>{tag.t}</span>)}</div><div className="project-actions"><a href={project.github} target="_blank" rel="noopener noreferrer">GitHub <Icon name="external" size={14}/></a>{project.live && <a href={project.live} target="_blank" rel="noopener noreferrer">Live demo <Icon name="external" size={14}/></a>}</div></div></motion.article>)}</div><div className="center-link reveal"><a className="text-link" href={LINKS.github} target="_blank" rel="noreferrer"><Icon name="github"/> More on GitHub <Icon name="external" size={16}/></a></div></section>
      <section id="about" className="about-section"><div className="section-wrap section-pad"><div className="about-layout"><div className="reveal"><p className="eyebrow"><span className="tiny-star"/> A LITTLE ABOUT ME</p><h2>About <em>me.</em></h2></div><div className="about-copy reveal"><p>I’m a B.Tech Computer Science student at ABES Institute of Technology and previously worked as a Generative AI Research Intern at Ve-Lyra Labs.</p><p>I build RAG pipelines and multi-agent systems, including structured retrieval for tax research. My background also spans machine learning, deep learning, NLP, LLM fine-tuning, and computer vision—from threat detection to attention monitoring.</p><a href="#contact" className="text-link">Contact me <Icon name="external" size={16}/></a></div></div><div className="about-metrics reveal"><div><strong>51<span>%</span></strong><p>fewer inference tokens on SP100<br/>SEC filings with TokenNinja</p></div><div><strong>1,499</strong><p>tax act sections indexed<br/>at Ve-Lyra Labs</p></div><div><strong>Top 5</strong><p>at the TigerGraph<br/>GraphRAG hackathon</p></div><div className="metric-note"><span><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M7.2 6.2 16.8 6.8M6.2 8.1l4.6 7.8M17.9 9.1 13.2 16"/><circle cx="5" cy="6" r="2.2"/><circle cx="19" cy="7" r="2.2"/><circle cx="12" cy="18" r="2.2"/></svg></span><p>B.Tech CSE<br/>2024–2028</p></div></div></div></section>
      <section id="experience" className="section-wrap section-pad"><div className="section-heading reveal"><div><p className="eyebrow"><span className="tiny-star"/> BACKGROUND</p><h2>Experience & <em>expertise.</em></h2></div><p>My internships, technical skills, certifications, and selected achievements.</p></div><div className="journey-grid"><div className="experience-list reveal"><div className="subheading">EXPERIENCE <span>↘</span></div>{EXPERIENCE.map(item => <article className="experience-item" key={item.company}><div className="experience-top"><h3>{item.role}</h3><span>{item.period}</span></div><p className="company">{item.url ? <a className="company-link" href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`${item.company} website (opens in a new tab)`}>{item.company} ↗</a> : item.company} · {item.type}</p>{item.summary && <p className="experience-summary">{item.summary}</p>}<ul>{item.bullets.map((bullet, i) => <li key={i}>{bullet}</li>)}</ul>{item.tags && <div className="tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div>}</article>)}</div><div className="skills-panel reveal"><div className="subheading">THE TOOLKIT <span>↘</span></div><h3>Technologies I work with.</h3><p>Tools and frameworks used across my projects and internships.</p>{SKILLS.map(skill => <div className="skill-group" key={skill.name}><h4>{skill.name}</h4><div className="tags">{skill.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div>)}<div className="cert-list"><h4>SELECTED CERTIFICATIONS</h4>{CERTS.map(cert => <p key={cert}>{cert}</p>)}</div></div></div></section>
      <section id="recognition" className="section-wrap section-pad recognition-section" aria-labelledby="recognition-heading"><div className="section-heading reveal"><div><p className="eyebrow"><span className="tiny-star"/> RECOGNITION</p><h2 id="recognition-heading">Along the <em>way.</em></h2></div><p>Hackathon results and open-source contributions.</p></div><div className="award-stack">{ACHIEVEMENTS.map((item, i) => { const [title, event] = item.title.split(' — '); return <article className="award-card" key={item.title} style={{ '--i': i }}><span className="award-index">{String(i + 1).padStart(2, '0')}</span><div><h3>{title}</h3>{event && <p className="award-event">{event}</p>}</div><p className="award-desc">{item.desc}</p></article>; })}</div></section>
      <Contact />
    </main><footer className="footer section-wrap"><a className="brand" href="#top"><span className="brand-mark">d<span>.</span></span><span>Dhruv Pandey</span></a><p>Generative AI · Agentic systems · RAG</p><div className="footer-links"><a href={LINKS.github} target="_blank" rel="noreferrer">GitHub</a><a href={LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={LINKS.twitter} target="_blank" rel="noreferrer">X / Twitter</a></div><a className="back-top" href="#top" aria-label="Back to top">↑</a></footer><Chatbot />
  </>;
}
export default App;



