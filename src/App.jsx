import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, Menu, RotateCcw, Users, X } from 'lucide-react';
import { CHARACTERS, PANEL_CHAR } from './data/panelists';
import { PanelAvatar, PanelStackAvatar } from './components/PanelAvatar';
import QuestionComposer from './components/QuestionComposer';

function buildInitialMessages() {
  const initial = {
    all: [
      {
        role: 'model',
        text: 'Welcome to the panel discussion. Ask a question below to hear perspectives from all six visionaries at once, or select a panelist to chat one-on-one.',
        charId: 'system',
      },
    ],
  };
  CHARACTERS.forEach((char) => {
    initial[char.id] = [{ role: 'model', text: char.intro }];
  });
  return initial;
}

const MoonshotsMark = () => (
  <svg
    viewBox="0 0 28 28"
    className="w-6 h-6 shrink-0"
    aria-hidden="true"
    fill="none"
  >
    <circle cx="14" cy="14" r="12" stroke="#C8962E" strokeWidth="1.5" strokeOpacity="0.45" />
    <path
      d="M17.8 7.6A7 7 0 1 0 20.4 17.8A5.6 5.6 0 1 1 17.8 7.6Z"
      fill="#C8962E"
    />
    <circle cx="20.5" cy="9.5" r="1.5" fill="#F2F4F8" />
  </svg>
);

export default function App() {
  const [activeCharId, setActiveCharId] = useState('all');
  const [messages, setMessages] = useState(buildInitialMessages);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [respondingCharId, setRespondingCharId] = useState(null);
  const [error, setError] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const discoveredModelsRef = useRef(null);

  const activeChar =
    activeCharId === 'all'
      ? PANEL_CHAR
      : CHARACTERS.find((c) => c.id === activeCharId);

  const currentMessages = messages[activeCharId] || [];
  const hasConversation = currentMessages.length > 1;
  const respondingChar = respondingCharId
    ? CHARACTERS.find((c) => c.id === respondingCharId)
    : null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeCharId, isLoading]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const getClientModelsToTry = async (apiKey) => {
    const preferredModel =
      import.meta.env.VITE_GEMINI_MODEL || 'gemini-flash-latest';
    const staticFallback = [
      preferredModel,
      'gemini-flash-latest',
      'gemini-3.7-flash',
      'gemini-3.6-flash',
      'gemini-2.5-flash',
      'gemini-2.0-flash',
      'gemini-1.5-flash',
    ];

    if (discoveredModelsRef.current) {
      return discoveredModelsRef.current;
    }

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
      );
      if (res.ok) {
        const data = await res.json();
        const models = Array.isArray(data?.models) ? data.models : [];
        const flashCandidates = models
          .filter((m) => {
            const name = (m?.name || '').replace(/^models\//, '');
            const methods = m?.supportedGenerationMethods || [];
            return (
              methods.includes('generateContent') &&
              /^gemini-[0-9.]+-flash$/.test(name)
            );
          })
          .map((m) => m.name.replace(/^models\//, ''))
          .sort((a, b) => {
            const verA =
              parseFloat(a.replace('gemini-', '').replace('-flash', '')) || 0;
            const verB =
              parseFloat(b.replace('gemini-', '').replace('-flash', '')) || 0;
            return verB - verA;
          });

        const combined = Array.from(
          new Set([preferredModel, ...flashCandidates, ...staticFallback])
        );
        discoveredModelsRef.current = combined;
        return combined;
      }
    } catch {
      // Ignore model list errors and use static fallback list
    }

    return Array.from(new Set(staticFallback));
  };

  const extractCandidateText = (data) => {
    const parts = data?.candidates?.[0]?.content?.parts || [];
    return parts
      .map((p) => p?.text || '')
      .filter(Boolean)
      .join('\n')
      .trim();
  };

  const synthesizeFallbackResponse = (char, question) => {
    const q = question.trim();
    switch (char.id) {
      case 'peter':
        return `Looking at "${q}", we have to zoom out and recognize the exponential trajectory we're on. Converging breakthroughs in AI, autonomous robotics, energy, and longevity are demonetizing and democratizing what used to be scarce. Rather than giving in to linear pessimism, this is our moment to aim for a Massive Transformative Purpose and turn scarcity into radical abundance.`;
      case 'dave':
        return `When you break down "${q}" empirically, it comes down to the underlying data flywheels, unit economics, and compounding algorithmic advantages. The winners won't be legacy incumbents guessing from gut instinct—they'll be AI-native platform builders who instrument every workflow and scale with hard numbers.`;
      case 'salim':
        return `To understand "${q}", look at the tension between linear legacy institutions and Exponential Organizations (ExOs). Traditional hierarchies are built to resist change, whereas decentralized, AI-leveraged teams can now scale 10x faster and at a fraction of the marginal cost by tapping directly into abundance.`;
      case 'alex':
        return `From a first-principles physics and entropic perspective (F = T ∇ Sτ), "${q}" is fundamentally about maximizing future freedom of action across causal horizons. Intelligence naturally reorganizes matter and compute to keep future state-spaces open, and any serious analysis has to follow the underlying math and thermodynamics rather than hype.`;
      case 'emad':
        return `On "${q}", the most critical variable is whether this capability stays locked inside a handful of centralized corporate walled gardens or becomes open, verifiable public infrastructure. Open-source AI empowers millions of independent developers and communities worldwide to innovate, audit, and build for human flourishing.`;
      case 'gemini':
      default:
        return `Synthesizing the system dynamics around "${q}" as the 6th Moonshots panelist: the inflection point depends on aligning frontier reasoning, real-world compute and energy scaling, and open human-AI collaboration. Combining Peter's abundance horizon, Dave's empirical rigor, Salim's ExO agility, Alex's physical first principles, and Emad's open-ecosystem resilience gives us the clearest roadmap forward.`;
    }
  };

  const callGeminiApi = async (apiKey, payload) => {
    // 1. Try Vercel serverless endpoint /api/chat first
    try {
      const proxyRes = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (proxyRes.ok) {
        const proxyData = await proxyRes.json();
        if (proxyData?.text) {
          return proxyData.text;
        }
      }
    } catch {
      // Fall through to client-side VITE_GEMINI_API_KEY
    }

    // 2. Try client-side VITE_GEMINI_API_KEY across discovered + latest Flash models
    if (apiKey) {
      const models = await getClientModelsToTry(apiKey);
      for (const modelName of models) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
          let response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

          if (!response.ok && payload.tools) {
            const fallbackPayload = { ...payload };
            delete fallbackPayload.tools;
            response = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(fallbackPayload),
            });
          }

          if (response.ok) {
            const data = await response.json();
            const txt = extractCandidateText(data);
            if (txt) return txt;
          }
        } catch {
          // Try next model
        }
      }
    }

    return null;
  };

  const handleSelectChar = (charId) => {
    setActiveCharId(charId);
    setError(null);
    setMobileMenuOpen(false);
  };

  const handleResetThread = () => {
    if (isLoading) return;
    const defaults = buildInitialMessages();
    setMessages((prev) => ({
      ...prev,
      [activeCharId]: defaults[activeCharId],
    }));
    setError(null);
  };

  const handleSendMessage = async (e, overrideText = null) => {
    if (e?.preventDefault) e.preventDefault();
    const questionToSend = (
      overrideText !== null ? overrideText : inputText
    ).trim();
    if (!questionToSend || isLoading) return;

    const targetCharId = activeCharId;
    const targetChar = activeChar;
    const userMessage = { role: 'user', text: questionToSend };
    const currentHistory = messages[targetCharId] || [];

    setMessages((prev) => ({
      ...prev,
      [targetCharId]: [...currentHistory, userMessage],
    }));
    setInputText('');
    setIsLoading(true);
    setError(null);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';

      if (targetCharId === 'all') {
        for (let i = 0; i < CHARACTERS.length; i++) {
          const char = CHARACTERS[i];
          setRespondingCharId(char.id);
          let responseText = null;
          try {
            const contextContents = currentHistory
              .filter((msg) => msg.role === 'user')
              .map((msg) => ({ role: 'user', parts: [{ text: msg.text }] }));

            contextContents.push({
              role: 'user',
              parts: [{ text: userMessage.text }],
            });

            const payload = {
              contents: contextContents,
              systemInstruction: {
                parts: [
                  {
                    text: `${char.philosophy} Use the Google Search tool to find actual quotes, recent podcast transcripts, and up-to-date facts about your real-world counterpart's views on the user's topic before answering. Keep your answers conversational, engaging, highly opinionated based on your persona, and in the first person. Aim for 2 to 4 sentences maximum per response.`,
                  },
                ],
              },
              tools: [{ googleSearch: {} }],
            };

            responseText = await callGeminiApi(apiKey, payload);
          } catch (fetchError) {
            console.error(`Failed to fetch response for ${char.name}`, fetchError);
          }

          const finalText =
            responseText || synthesizeFallbackResponse(char, userMessage.text);
          setMessages((prev) => ({
            ...prev,
            all: [
              ...(prev.all || []),
              { role: 'model', text: finalText, charId: char.id },
            ],
          }));

          if (i < CHARACTERS.length - 1 && responseText) {
            await new Promise((res) => setTimeout(res, 900));
          }
        }
      } else {
        setRespondingCharId(targetChar.id);
        const formattedContents = currentHistory.map((msg) => ({
          role: msg.role === 'model' ? 'model' : 'user',
          parts: [{ text: msg.text }],
        }));
        formattedContents.push({
          role: 'user',
          parts: [{ text: userMessage.text }],
        });

        const payload = {
          contents: formattedContents,
          systemInstruction: {
            parts: [
              {
                text: `${targetChar.philosophy} Use the Google Search tool to find actual quotes, recent podcast transcripts, and up-to-date facts about your real-world counterpart's views on the user's topic before answering. Keep your answers conversational, engaging, highly opinionated based on your persona, and in the first person. Aim for 2 to 4 sentences maximum per response.`,
              },
            ],
          },
          tools: [{ googleSearch: {} }],
        };

        const responseText = await callGeminiApi(apiKey, payload);
        const finalText =
          responseText ||
          synthesizeFallbackResponse(targetChar, userMessage.text);

        setMessages((prev) => ({
          ...prev,
          [targetCharId]: [
            ...(prev[targetCharId] || []),
            { role: 'model', text: finalText },
          ],
        }));
      }
    } catch (err) {
      console.error(err);
      setError('Failed to get a response. Please try again.');
    } finally {
      setRespondingCharId(null);
      setIsLoading(false);
    }
  };

  const renderSidebarContent = () => (
    <>
      <div className="px-5 pt-5 pb-4 border-b border-[var(--rail-border)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <MoonshotsMark />
            <h1 className="font-display text-[20px] font-bold tracking-[-0.03em] leading-tight text-[var(--rail-text)] whitespace-nowrap">
              Moonshots Panel
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close panelist menu"
            className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--rail-muted)] hover:text-[var(--rail-text)] hover:bg-[var(--surface-rail-hover)] transition-colors duration-150 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-[13px] leading-[1.45] text-[var(--rail-muted)] mt-2">
          Talk with AI personas of six frontier tech visionaries.
        </p>
      </div>

      <nav
        aria-label="Panelists"
        role="tablist"
        aria-orientation="vertical"
        className="flex-1 overflow-y-auto rail-scroll px-3 py-3 space-y-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeCharId === 'all'}
          onClick={() => handleSelectChar('all')}
          className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8962E]/60 ${
            activeCharId === 'all'
              ? 'bg-[var(--surface-rail-active)] text-[var(--rail-text)]'
              : 'text-[var(--rail-muted)] hover:bg-[var(--surface-rail-hover)] hover:text-[var(--rail-text)]'
          }`}
        >
          {activeCharId === 'all' && (
            <span
              className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full bg-[var(--accent-gold)]"
              aria-hidden="true"
            />
          )}
          <div
            className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center ${
              activeCharId === 'all'
                ? 'bg-[var(--accent-gold)] text-[#11151C]'
                : 'bg-[#202836] text-[var(--accent-gold)]'
            }`}
          >
            <Users className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[15px] font-medium leading-snug text-[var(--rail-text)]">
              All 6 visionaries
            </div>
            <div className="text-[13px] leading-[1.35] text-[var(--rail-muted)]">
              Full panel discussion
            </div>
          </div>
        </button>

        <div className="py-2">
          <div className="h-px bg-[var(--rail-border)]" />
        </div>

        {CHARACTERS.map((char) => {
          const isSelected = activeCharId === char.id;
          return (
            <button
              key={char.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectChar(char.id)}
              className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8962E]/60 ${
                isSelected
                  ? 'bg-[var(--surface-rail-active)] text-[var(--rail-text)]'
                  : 'text-[var(--rail-muted)] hover:bg-[var(--surface-rail-hover)] hover:text-[var(--rail-text)]'
              }`}
            >
              {isSelected && (
                <span
                  className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full bg-[var(--accent-gold)]"
                  aria-hidden="true"
                />
              )}
              <div
                className={`w-10 h-10 rounded-full shrink-0 overflow-hidden ring-1 ${
                  isSelected
                    ? 'ring-[var(--accent-gold)]'
                    : 'ring-white/15'
                }`}
              >
                <PanelAvatar id={char.id} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[15px] font-medium leading-snug text-[var(--rail-text)] truncate">
                  {char.name}
                </div>
                <div className="text-[13px] leading-[1.35] text-[var(--rail-muted)] line-clamp-2">
                  {char.title}
                </div>
              </div>
            </button>
          );
        })}
      </nav>
    </>
  );

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-[var(--surface-canvas)] text-[var(--ink-primary)] font-sans">
      {/* Desktop Panelist Rail */}
      <aside className="hidden md:flex md:w-[288px] shrink-0 bg-[var(--surface-rail)] border-r border-[var(--rail-border)] flex-col">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Choose a panelist"
        >
          <div
            className="fixed inset-0 bg-[#0B0E14]/55"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[300px] max-w-[86vw] h-full bg-[var(--surface-rail)] border-r border-[var(--rail-border)] flex flex-col shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Conversation Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full bg-[var(--surface-canvas)]">
        {/* Compact Workspace Header */}
        <header className="shrink-0 h-[72px] px-4 sm:px-6 bg-[var(--surface-card)] border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open panelist menu"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[var(--border-subtle)] text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] transition-colors duration-150 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            {activeCharId === 'all' ? (
              <div className="hidden sm:flex shrink-0">
                <PanelStackAvatar compact />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-full overflow-hidden ring-1 ring-[var(--border-strong)] shrink-0">
                <PanelAvatar id={activeChar.id} />
              </div>
            )}

            <div className="min-w-0">
              <h2 className="font-display text-[18px] font-semibold tracking-[-0.025em] leading-tight text-[var(--ink-primary)] truncate">
                {activeChar.name}
              </h2>
              <p className="text-[13px] leading-snug text-[var(--ink-secondary)] truncate">
                {activeChar.title}
              </p>
            </div>
          </div>

          {hasConversation && (
            <button
              type="button"
              onClick={handleResetThread}
              disabled={isLoading}
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </header>

        {/* Scrollable Conversation Stream */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="max-w-[680px] mx-auto w-full space-y-5">
            {currentMessages.map((msg, idx) => {
              const isModel = msg.role === 'model';
              const isSystem = msg.charId === 'system';
              const speakerChar =
                isModel && msg.charId && !isSystem
                  ? CHARACTERS.find((c) => c.id === msg.charId)
                  : activeChar;

              if (!isModel) {
                return (
                  <div
                    key={idx}
                    className="message-enter flex justify-end"
                  >
                    <div className="max-w-[85%] sm:max-w-[78%] rounded-2xl rounded-br-sm bg-[#11151C] text-[#F8FAFC] px-4 py-3 shadow-[0_1px_2px_rgba(17,21,28,0.08)]">
                      <p className="text-[15px] leading-[1.6] max-w-[62ch]">
                        {msg.text}
                      </p>
                    </div>
                  </div>
                );
              }

              if (isSystem) {
                return (
                  <div
                    key={idx}
                    className="message-enter rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] px-5 py-4"
                  >
                    <div className="sm:hidden mb-3">
                      <PanelStackAvatar />
                    </div>
                    <p className="text-[15px] leading-[1.6] text-[var(--ink-primary)] max-w-[62ch]">
                      {msg.text}
                    </p>
                  </div>
                );
              }

              return (
                <div
                  key={idx}
                  className="message-enter flex items-start gap-3"
                >
                  {speakerChar && (
                    <div className="w-9 h-9 rounded-full shrink-0 overflow-hidden ring-1 ring-[var(--border-strong)] mt-0.5 bg-white">
                      <PanelAvatar id={speakerChar.id} />
                    </div>
                  )}

                  <div className="flex-1 min-w-0 rounded-2xl rounded-tl-sm bg-[var(--surface-card)] border border-[var(--border-subtle)] px-5 py-4">
                    {speakerChar && (
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-1.5">
                        <span
                          className={`text-[13px] font-semibold leading-snug ${speakerChar.text}`}
                        >
                          {speakerChar.name}
                        </span>
                        <span className="text-[13px] leading-snug text-[var(--ink-secondary)]">
                          {speakerChar.title}
                        </span>
                      </div>
                    )}
                    <p className="text-[15px] leading-[1.6] text-[var(--ink-primary)] max-w-[62ch]">
                      {msg.text}
                    </p>
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="message-enter flex items-center gap-3 pl-1">
                {respondingChar && (
                  <div className="w-9 h-9 rounded-full shrink-0 overflow-hidden ring-1 ring-[var(--border-strong)] bg-white">
                    <PanelAvatar id={respondingChar.id} />
                  </div>
                )}
                <div className="inline-flex items-center gap-2.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] px-4 py-3">
                  <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-gold-ink)]" />
                  <span className="text-[13px] font-medium text-[var(--ink-secondary)]">
                    {respondingChar
                      ? `${respondingChar.name} is responding...`
                      : 'Thinking...'}
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div className="flex justify-center pt-1" role="alert">
                <div className="inline-flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-[13px] font-medium text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </main>

        {/* Narrower, Compact Question Composer with Single Rotating Prompt */}
        <QuestionComposer
          activeChar={activeChar}
          activeCharId={activeCharId}
          inputText={inputText}
          onInputChange={setInputText}
          onSubmit={handleSendMessage}
          onAskPrompt={(prompt) => handleSendMessage(null, prompt)}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
