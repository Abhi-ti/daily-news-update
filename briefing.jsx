import { useState, useRef } from "react";

var AI_CONCEPTS = [
  "Reinforcement Learning from Human Feedback (RLHF)",
  "Context Engineering",
  "Mixture of Experts (MoE)",
  "Chain-of-Thought Prompting",
  "Retrieval-Augmented Generation (RAG)",
  "Constitutional AI",
  "Tool Use and Function Calling in LLMs",
  "Model Context Protocol (MCP)",
  "KV Cache Optimization",
  "LoRA Fine-Tuning",
  "Agentic Workflows",
  "Reward Modeling",
  "Proximal Policy Optimization (PPO)",
  "Direct Preference Optimization (DPO)",
  "Sparse Attention Mechanisms",
  "Speculative Decoding",
  "Test-Time Compute Scaling",
  "Multi-Agent Systems",
  "Prompt Caching",
  "Embedding Models and Vector Search",
  "Distillation (Model Compression)",
  "Grounding and Hallucination Mitigation",
  "Neurosymbolic AI",
  "In-Context Learning",
  "RLVR (Reinforcement Learning with Verifiable Rewards)",
  "Diffusion Models",
  "State Space Models (Mamba)",
  "Quantization (INT4 and INT8)",
  "Instruction Tuning",
  "Red Teaming and Adversarial Robustness"
];

function getRandomConcept(exclude) {
  var available = AI_CONCEPTS.filter(function(c) { return c !== exclude; });
  return available[Math.floor(Math.random() * available.length)];
}

function getDayBasedConcept() {
  var start = new Date("2025-01-01").getTime();
  var now = new Date().getTime();
  var dayIndex = Math.floor((now - start) / (1000 * 60 * 60 * 24));
  return AI_CONCEPTS[dayIndex % AI_CONCEPTS.length];
}

function formatDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });
}

var SECTIONS = [
  { id: "ai_ml", title: "AI and Machine Learning", icon: "\u25C8", query: "latest AI machine learning news developments today 2026" },
  { id: "startups", title: "Startups and VC", icon: "\u25C7", query: "startup venture capital funding news today 2026" },
  { id: "policy", title: "Tech Policy and Regulation", icon: "\u25C6", query: "AI technology policy regulation government news today 2026" }
];

function extractText(data) {
  try {
    if (!data) return "";
    if (!data.content) return "";
    if (!Array.isArray(data.content)) return "";
    var texts = [];
    for (var i = 0; i < data.content.length; i++) {
      var block = data.content[i];
      if (block && block.type === "text" && typeof block.text === "string") {
        texts.push(block.text);
      }
    }
    return texts.join("");
  } catch (e) {
    return "";
  }
}

function tryParseJSON(text) {
  try {
    if (!text || typeof text !== "string") return null;
    var cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleaned);
  } catch (e) {
    return null;
  }
}

function safeStr(val) {
  if (val === null || val === undefined) return "";
  return String(val);
}

function fetchSection(section) {
  return fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      tools: [{ type: "web_search_20250305", name: "web_search" }],
      messages: [{
        role: "user",
        content: "Search for the most important " + section.query + ". Return ONLY a JSON array of 3-4 news items. Each item must have: \"headline\" (string), \"summary\" (1-2 sentence summary), \"source\" (publication name), \"url\" (the direct URL to the article). No markdown, no code fences, just the raw JSON array."
      }]
    })
  })
  .then(function(res) { return res.json(); })
  .then(function(data) {
    var text = extractText(data);
    if (!text) return [{ headline: "No results", summary: "API returned no text.", source: "-", url: "" }];
    var parsed = tryParseJSON(text);
    if (parsed && Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map(function(item) {
        return {
          headline: safeStr(item.headline) || "Untitled",
          summary: safeStr(item.summary),
          source: safeStr(item.source) || "Unknown",
          url: safeStr(item.url)
        };
      });
    }
    return [{ headline: "Could not parse", summary: text.slice(0, 200), source: "-", url: "" }];
  })
  .catch(function(err) {
    return [{ headline: "Failed to load", summary: safeStr(err), source: "-", url: "" }];
  });
}

function fetchConcept(concept) {
  return fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      tools: [{ type: "web_search_20250305", name: "web_search" }],
      messages: [{
        role: "user",
        content: "Explain \"" + concept + "\" as a 2-minute technical briefing for a design engineer at an AI startup who is smart but not an ML researcher. Return ONLY a valid JSON object (no markdown, no code fences) with exactly these fields: \"title\" (the concept name), \"eli5\" (2-3 sentences explaining it like you would to a smart friend over coffee, no jargon), \"what_it_is\" (2-3 sentences defining the concept clearly, use technical terms but define them inline in parentheses when first introduced), \"how_it_works\" (3-4 sentences explaining the underlying mechanism or science, what is actually happening mathematically or architecturally step by step, with technical terms defined inline), \"why_it_matters\" (2-3 sentences on practical relevance for someone building AI products in 2025), \"one_liner\" (a single memorable sentence that captures the essence)."
      }]
    })
  })
  .then(function(res) { return res.json(); })
  .then(function(data) {
    var text = extractText(data);
    if (!text) return { title: concept, eli5: "", what_it_is: "No response from API.", how_it_works: "", why_it_matters: "", one_liner: "" };
    var parsed = tryParseJSON(text);
    if (parsed && (parsed.what_it_is || parsed.title)) {
      return {
        title: safeStr(parsed.title) || concept,
        eli5: safeStr(parsed.eli5),
        what_it_is: safeStr(parsed.what_it_is),
        how_it_works: safeStr(parsed.how_it_works),
        why_it_matters: safeStr(parsed.why_it_matters),
        one_liner: safeStr(parsed.one_liner)
      };
    }
    return { title: concept, eli5: "", what_it_is: text.slice(0, 400), how_it_works: "", why_it_matters: "", one_liner: "" };
  })
  .catch(function(err) {
    return { title: concept, eli5: "", what_it_is: "Failed to load: " + safeStr(err), how_it_works: "", why_it_matters: "", one_liner: "" };
  });
}

function NewsCard(props) {
  var item = props.item || {};
  var index = props.index || 0;
  return (
    <div
      onClick={function() { if (item.url) window.open(item.url, "_blank", "noopener,noreferrer"); }}
      style={{
        padding: "16px 0",
        borderBottom: "1px solid rgba(180,170,155,0.15)",
        animation: "fadeSlide 0.4s ease " + (index * 0.08) + "s both",
        cursor: item.url ? "pointer" : "default",
        transition: "background 0.15s"
      }}
      onMouseEnter={function(e) { if (item.url) e.currentTarget.style.background = "rgba(180,170,155,0.06)"; }}
      onMouseLeave={function(e) { e.currentTarget.style.background = "transparent"; }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 13, color: "#a0937e", minWidth: 20, paddingTop: 2 }}>
          {String(index + 1).padStart(2, "0")}
        </span>
        <div style={{ flex: 1 }}>
          <h4 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: "#2c2825", lineHeight: 1.4, fontFamily: "'Source Serif 4', Georgia, serif" }}>
            {safeStr(item.headline)}
            {item.url ? <span style={{ fontSize: 12, color: "#a0937e", marginLeft: 6, fontWeight: 400 }}>{"\u2197"}</span> : null}
          </h4>
          <p style={{ margin: "6px 0 0", fontSize: 13.5, color: "#5a534b", lineHeight: 1.55, fontFamily: "'DM Sans', sans-serif" }}>
            {safeStr(item.summary)}
          </p>
          <span style={{ fontSize: 11, color: "#a0937e", fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: 6, display: "inline-block" }}>
            {safeStr(item.source)}
          </span>
        </div>
      </div>
    </div>
  );
}

function SectionBlock(props) {
  var section = props.section || {};
  var items = props.items || [];
  var loading = props.loading;
  return (
    <div style={{ marginBottom: 36 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, paddingBottom: 10, borderBottom: "2px solid #2c2825" }}>
        <span style={{ fontSize: 16, color: "#a0937e" }}>{section.icon || ""}</span>
        <h3 style={{ margin: 0, fontSize: 13, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.12em", color: "#2c2825", fontFamily: "'DM Sans', sans-serif" }}>
          {section.title || ""}
        </h3>
      </div>
      {loading ? (
        <div style={{ padding: "20px 0" }}>
          <div style={{ height: 14, background: "rgba(180,170,155,0.12)", borderRadius: 4, marginBottom: 12, width: "70%", animation: "shimmer 1.5s infinite" }} />
          <div style={{ height: 14, background: "rgba(180,170,155,0.12)", borderRadius: 4, marginBottom: 12, width: "55%", animation: "shimmer 1.5s infinite" }} />
          <div style={{ height: 14, background: "rgba(180,170,155,0.12)", borderRadius: 4, marginBottom: 12, width: "40%", animation: "shimmer 1.5s infinite" }} />
        </div>
      ) : (
        items.map(function(item, i) { return <NewsCard key={i} item={item} index={i} />; })
      )}
    </div>
  );
}

function ConceptBlock(props) {
  var concept = props.concept;
  var loading = props.loading;

  if (loading) {
    return (
      <div style={{ background: "linear-gradient(135deg, #2c2825 0%, #3d3632 100%)", borderRadius: 12, padding: 32, marginBottom: 36 }}>
        <div style={{ height: 14, background: "rgba(255,255,255,0.08)", borderRadius: 4, marginBottom: 12, width: "70%", animation: "shimmer 1.5s infinite" }} />
        <div style={{ height: 14, background: "rgba(255,255,255,0.08)", borderRadius: 4, marginBottom: 12, width: "50%", animation: "shimmer 1.5s infinite" }} />
        <div style={{ height: 14, background: "rgba(255,255,255,0.08)", borderRadius: 4, marginBottom: 12, width: "30%", animation: "shimmer 1.5s infinite" }} />
      </div>
    );
  }

  if (!concept) return null;

  var title = safeStr(concept.title);
  var oneLiner = safeStr(concept.one_liner);
  var eli5 = safeStr(concept.eli5);
  var whatItIs = safeStr(concept.what_it_is);
  var howItWorks = safeStr(concept.how_it_works);
  var whyItMatters = safeStr(concept.why_it_matters);

  return (
    <div style={{ background: "linear-gradient(135deg, #2c2825 0%, #3d3632 100%)", borderRadius: 12, padding: 32, marginBottom: 36, animation: "fadeSlide 0.5s ease both" }}>
      <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.15em", color: "#c4a882", fontFamily: "'DM Sans', sans-serif", marginBottom: 8 }}>
        Concept of the Day
      </div>
      <h3 style={{ margin: "0 0 16px", fontSize: 22, fontWeight: 700, color: "#f5f0e8", fontFamily: "'Source Serif 4', Georgia, serif", lineHeight: 1.3 }}>
        {title}
      </h3>

      {oneLiner ? (
        <div style={{ fontSize: 14, color: "#c4a882", fontStyle: "italic", fontFamily: "'Source Serif 4', Georgia, serif", marginBottom: 18, paddingLeft: 16, borderLeft: "2px solid rgba(196,168,130,0.3)", lineHeight: 1.5 }}>
          {oneLiner}
        </div>
      ) : null}

      {eli5 ? (
        <div style={{ marginBottom: 16, background: "rgba(196,168,130,0.08)", borderRadius: 8, padding: "14px 16px" }}>
          <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#c4a882", marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>
            The simple version
          </div>
          <p style={{ margin: 0, fontSize: 14, color: "#f0e8d8", lineHeight: 1.6, fontFamily: "'DM Sans', sans-serif" }}>
            {eli5}
          </p>
        </div>
      ) : null}

      {whatItIs ? (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#a0937e", marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>
            What it is
          </div>
          <p style={{ margin: 0, fontSize: 14, color: "#e0d8cc", lineHeight: 1.6, fontFamily: "'DM Sans', sans-serif" }}>
            {whatItIs}
          </p>
        </div>
      ) : null}

      {howItWorks ? (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#a0937e", marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>
            How it works
          </div>
          <p style={{ margin: 0, fontSize: 14, color: "#e0d8cc", lineHeight: 1.6, fontFamily: "'DM Sans', sans-serif" }}>
            {howItWorks}
          </p>
        </div>
      ) : null}

      {whyItMatters ? (
        <div>
          <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#a0937e", marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>
            Why it matters
          </div>
          <p style={{ margin: 0, fontSize: 14, color: "#e0d8cc", lineHeight: 1.6, fontFamily: "'DM Sans', sans-serif" }}>
            {whyItMatters}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export default function DailyBriefing() {
  var _s = useState("idle"), status = _s[0], setStatus = _s[1];
  var _n = useState({}), newsData = _n[0], setNewsData = _n[1];
  var _c = useState(null), conceptData = _c[0], setConceptData = _c[1];
  var _l = useState({}), loadingSections = _l[0], setLoadingSections = _l[1];
  var _cl = useState(false), conceptLoading = _cl[0], setConceptLoading = _cl[1];
  var _cp = useState(false), copied = _cp[0], setCopied = _cp[1];
  var _cc = useState(getDayBasedConcept), currentConcept = _cc[0], setCurrentConcept = _cc[1];
  var _gc = useState(0), generateCount = _gc[0], setGenerateCount = _gc[1];
  var contentRef = useRef(null);

  function generate() {
    var conceptToUse = currentConcept;
    if (generateCount > 0) {
      conceptToUse = getRandomConcept(currentConcept);
      setCurrentConcept(conceptToUse);
    }
    setGenerateCount(function(c) { return c + 1; });
    setStatus("loading");
    setNewsData({});
    setConceptData(null);
    setCopied(false);

    var sl = {};
    SECTIONS.forEach(function(s) { sl[s.id] = true; });
    setLoadingSections(sl);
    setConceptLoading(true);

    var allPromises = [];

    SECTIONS.forEach(function(section) {
      var p = fetchSection(section).then(function(items) {
        setNewsData(function(prev) {
          var next = {};
          Object.keys(prev).forEach(function(k) { next[k] = prev[k]; });
          next[section.id] = items;
          return next;
        });
        setLoadingSections(function(prev) {
          var next = {};
          Object.keys(prev).forEach(function(k) { next[k] = prev[k]; });
          next[section.id] = false;
          return next;
        });
      });
      allPromises.push(p);
    });

    var cp = fetchConcept(conceptToUse).then(function(data) {
      setConceptData(data);
      setConceptLoading(false);
    });
    allPromises.push(cp);

    Promise.all(allPromises).then(function() {
      setStatus("done");
    }).catch(function() {
      setStatus("done");
    });
  }

  function buildEmailBody() {
    var body = "DAILY BRIEFING - " + formatDate() + "\n\n";
    SECTIONS.forEach(function(section) {
      body += "=== " + (section.title || "").toUpperCase() + " ===\n\n";
      var items = newsData[section.id] || [];
      items.forEach(function(item, i) {
        body += (i + 1) + ". " + safeStr(item.headline) + "\n" + safeStr(item.summary) + "\n- " + safeStr(item.source);
        if (item.url) body += "\n" + item.url;
        body += "\n\n";
      });
    });
    if (conceptData) {
      body += "=== CONCEPT OF THE DAY ===\n\n";
      body += safeStr(conceptData.title) + "\n\n";
      if (conceptData.one_liner) body += "\"" + safeStr(conceptData.one_liner) + "\"\n\n";
      if (conceptData.eli5) body += "The simple version: " + safeStr(conceptData.eli5) + "\n\n";
      if (conceptData.what_it_is) body += "What it is: " + safeStr(conceptData.what_it_is) + "\n\n";
      if (conceptData.how_it_works) body += "How it works: " + safeStr(conceptData.how_it_works) + "\n\n";
      if (conceptData.why_it_matters) body += "Why it matters: " + safeStr(conceptData.why_it_matters) + "\n";
    }
    return body;
  }

  function copyToClipboard() {
    try { navigator.clipboard.writeText(buildEmailBody()); } catch(e) {}
    setCopied(true);
    setTimeout(function() { setCopied(false); }, 2000);
  }

  function openInMail() {
    var to = encodeURIComponent("abhi@thirdlayer.inc");
    var subject = encodeURIComponent("Daily Briefing - " + formatDate());
    var body = encodeURIComponent(buildEmailBody());
    window.open("mailto:" + to + "?subject=" + subject + "&body=" + body, "_blank");
  }

  var hasContent = status === "done" || Object.keys(newsData).length > 0;

  return (
    <div style={{ minHeight: "100vh", background: "#f5f0e8", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{
        "@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Source+Serif+4:ital,wght@0,400;0,600;0,700;1,400&family=Playfair+Display:wght@400;700&display=swap');" +
        "@keyframes fadeSlide{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}" +
        "@keyframes shimmer{0%,100%{opacity:0.4}50%{opacity:0.8}}" +
        "@keyframes spin{to{transform:rotate(360deg)}}" +
        "*{box-sizing:border-box}"
      }</style>

      <div style={{ maxWidth: 640, margin: "0 auto", padding: "48px 24px 0" }}>
        <div style={{ textAlign: "center", marginBottom: 40, animation: "fadeSlide 0.5s ease both" }}>
          <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.2em", color: "#a0937e", marginBottom: 12 }}>
            {formatDate()}
          </div>
          <h1 style={{ margin: 0, fontSize: 36, fontWeight: 700, color: "#2c2825", fontFamily: "'Source Serif 4', Georgia, serif", lineHeight: 1.2 }}>
            Daily Briefing
          </h1>
          <p style={{ margin: "8px 0 0", fontSize: 14, color: "#7a7168", fontStyle: "italic", fontFamily: "'Source Serif 4', Georgia, serif" }}>
            {"AI \u00b7 Startups \u00b7 Policy \u00b7 One concept at a time"}
          </p>

          <div style={{ marginTop: 28, display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              onClick={generate}
              disabled={status === "loading"}
              style={{
                padding: "12px 32px", fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
                background: status === "loading" ? "#5a534b" : "#2c2825", color: "#f5f0e8",
                border: "none", borderRadius: 8, cursor: status === "loading" ? "default" : "pointer",
                letterSpacing: "0.04em", transition: "all 0.2s", display: "flex", alignItems: "center", gap: 8
              }}
            >
              {status === "loading" ? (
                <span style={{ width: 14, height: 14, border: "2px solid rgba(245,240,232,0.3)", borderTopColor: "#f5f0e8", borderRadius: "50%", display: "inline-block", animation: "spin 0.8s linear infinite" }} />
              ) : null}
              {status === "idle" ? "Generate Today's Briefing" : status === "loading" ? "Searching the web..." : "Regenerate"}
            </button>

            {hasContent ? (
              <>
                <button
                  onClick={openInMail}
                  style={{ padding: "12px 24px", fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", background: "transparent", color: "#2c2825", border: "1.5px solid #2c2825", borderRadius: 8, cursor: "pointer", letterSpacing: "0.04em", transition: "all 0.2s" }}
                >
                  Email to abhi@
                </button>
                <button
                  onClick={copyToClipboard}
                  style={{ padding: "12px 24px", fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", background: "transparent", color: "#7a7168", border: "1.5px solid rgba(180,170,155,0.3)", borderRadius: 8, cursor: "pointer", letterSpacing: "0.04em", transition: "all 0.2s" }}
                >
                  {copied ? "Copied!" : "Copy text"}
                </button>
              </>
            ) : null}
          </div>
        </div>

        {(status === "loading" || hasContent) ? (
          <div style={{ height: 1, background: "linear-gradient(90deg, transparent, #a0937e, transparent)", marginBottom: 36 }} />
        ) : null}

        <div ref={contentRef}>
          {(conceptLoading || conceptData) ? (
            <ConceptBlock concept={conceptData} loading={conceptLoading} />
          ) : null}

          {SECTIONS.map(function(section) {
            var items = newsData[section.id];
            var isLoading = loadingSections[section.id];
            if (!isLoading && !items) return null;
            return <SectionBlock key={section.id} section={section} items={items || []} loading={isLoading} />;
          })}
        </div>

        {status === "idle" ? (
          <div style={{ textAlign: "center", padding: "40px 0 60px", animation: "fadeSlide 0.5s ease 0.2s both" }}>
            <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.12em", color: "#a0937e", marginBottom: 8 }}>
              {"Today's concept"}
            </div>
            <div style={{ fontSize: 20, fontFamily: "'Source Serif 4', Georgia, serif", color: "#2c2825", fontWeight: 600 }}>
              {currentConcept}
            </div>
          </div>
        ) : null}

        {hasContent ? (
          <div style={{ textAlign: "center", padding: "24px 0 48px", fontSize: 11, color: "#a0937e", letterSpacing: "0.05em" }}>
            {"Generated with live web search \u00b7 " + formatDate()}
          </div>
        ) : null}
      </div>
    </div>
  );
}
