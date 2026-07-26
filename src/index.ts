import express from 'express';
import cors from 'cors';
import path from 'path';
import { config } from './config/env';
import { AppModule } from './app.module';
import { generateQRDataUrl } from './modules/connections/qr.service';

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files from public folder & Signal Radar landing route
app.use(express.static(path.join(__dirname, '../public')));
app.get('/signal', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/signal.html'));
});

// Express REST API routes for MCP Tools
app.get('/api/profiles', async (req, res) => {
  try {
    const profiles = await AppModule.profiles.tools.getAllProfiles();
    res.json({ success: true, data: profiles });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/profiles/:id', async (req, res) => {
  try {
    const profile = await AppModule.profiles.tools.getProfile(req.params.id);
    if (!profile) return res.status(404).json({ success: false, error: 'Profile not found' });
    res.json({ success: true, data: profile });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/profiles', async (req, res) => {
  try {
    const result = await AppModule.profiles.tools.createProfile(req.body);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

app.get('/api/matches', async (req, res) => {
  try {
    const userId = req.query.userId as string;
    if (!userId) return res.status(400).json({ success: false, error: 'userId is required query parameter' });

    const result = await AppModule.matching.tools.getMatches({ userId, limit: 15 });
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/connections', async (req, res) => {
  try {
    const userId = req.query.userId as string;
    if (!userId) return res.status(400).json({ success: false, error: 'userId is required query parameter' });
    const connections = await AppModule.connections.tools.getConnections(userId);
    res.json({ success: true, data: connections });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/connections/:id', async (req, res) => {
  try {
    const result = await AppModule.connections.tools.deleteConnection(req.params.id);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

app.post('/api/connect', async (req, res) => {
  try {
    const result = await AppModule.connections.tools.connectViaQR(req.body);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

app.post('/api/connections/:id/notes', async (req, res) => {
  try {
    const result = await AppModule.connections.tools.addNote({
      connectionId: req.params.id,
      note: req.body.note || '',
    });
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

app.post('/api/notes', async (req, res) => {
  try {
    const result = await AppModule.connections.tools.addNote(req.body);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

app.post('/api/generate-followup', async (req, res) => {
  try {
    const result = await AppModule.matching.tools.generateFollowup(req.body);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

app.get('/api/qr', async (req, res) => {
  try {
    const text = req.query.text as string || 'QR_DEFAULT';
    const dataUrl = await generateQRDataUrl(text);
    res.json({ success: true, dataUrl });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Serve modern interactive Web App UI
app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Converge | Where Professionals Meet</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: { sans: ['Inter', 'sans-serif'], display: ['Space Grotesk', 'sans-serif'], mono: ['IBM Plex Mono', 'monospace'] },
        }
      }
    }
  </script>
  <style>
    body { background-color: #090D16; color: #F8FAFC; font-family: 'Inter', sans-serif; overflow-x: hidden; }
    .glass { background: rgba(15, 23, 42, 0.75); backdrop-filter: blur(16px); border: 1px solid rgba(255, 255, 255, 0.08); }
    .glow-indigo { box-shadow: 0 0 35px -5px rgba(99, 102, 241, 0.35); }
    .glow-emerald { box-shadow: 0 0 35px -5px rgba(16, 185, 129, 0.35); }

    /* Hide all browser scrollbars / sliding bars globally */
    html, body, div, aside, main {
      -ms-overflow-style: none !important;  /* IE and Edge */
      scrollbar-width: none !important;  /* Firefox */
    }
    ::-webkit-scrollbar {
      display: none !important;
      width: 0px !important;
      height: 0px !important;
      background: transparent !important;
    }

    /* Radar Hero Styles */
    .radar-eyebrow { font-family: 'IBM Plex Mono', monospace; font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #8B5CF6; margin-bottom: 10px; }
    .radar-wrap { position: relative; width: 240px; height: 240px; margin: 0 auto 12px auto; }
    .radar-ring { position: absolute; inset: 0; border-radius: 50%; border: 1px solid rgba(255, 255, 255, 0.12); }
    .radar-ring:nth-child(2) { inset: 28px; border-color: rgba(255, 255, 255, 0.15); }
    .radar-ring:nth-child(3) { inset: 56px; border-color: rgba(255, 255, 255, 0.18); }
    .radar-ring:nth-child(4) { inset: 84px; border-color: rgba(255, 255, 255, 0.22); }
    .radar-sweep {
      position: absolute; inset: 0; border-radius: 50%;
      background: conic-gradient(from 0deg, transparent 0deg, transparent 300deg, rgba(139,92,246,0.3) 340deg, rgba(139,92,246,0.7) 360deg);
      animation: sweep 4s linear infinite;
    }
    @keyframes sweep { to { transform: rotate(360deg); } }
    .blip {
      position: absolute; width: 8px; height: 8px; border-radius: 50%;
      background: #8A97A6; box-shadow: 0 0 0 rgba(139,92,246,0);
      transform: translate(-50%, -50%); transition: all 0.3s;
    }
    .blip.hit { background: #8B5CF6; animation: ping 2.6s ease-in-out infinite; }
    @keyframes ping {
      0%,100% { box-shadow: 0 0 0 0 rgba(139,92,246,0.6); }
      50% { box-shadow: 0 0 0 10px rgba(139,92,246,0); }
    }
    .radar-title { font-family: 'Space Grotesk', sans-serif; font-size: clamp(24px, 4vw, 36px); line-height: 1.15; font-weight: 700; max-width: 580px; margin: 0 auto 10px auto; }
    .radar-title em { color: #8B5CF6; font-style: normal; }
    .radar-sub { max-width: 460px; color: #8A97A6; line-height: 1.4; margin: 0 auto 16px auto; }
  </style>
</head>
<body class="min-h-screen flex flex-col selection:bg-indigo-500 selection:text-white relative bg-[#090D16] overflow-hidden">

  <!-- ==================== PORTAL LANDING ENTRANCE GATE ==================== -->
  <div id="portal-landing" class="fixed inset-0 z-[100] bg-[#090D16] flex flex-col items-center justify-center p-4 overflow-hidden">
    <!-- Glowing background aura -->
    <div class="absolute w-[500px] h-[500px] bg-indigo-600/15 rounded-full blur-[120px] pointer-events-none -top-20 -left-20"></div>
    <div class="absolute w-[400px] h-[400px] bg-emerald-600/15 rounded-full blur-[100px] pointer-events-none -bottom-20 -right-20"></div>

    <div class="max-w-lg w-full text-center space-y-4 relative z-10 py-2 my-auto">

      <!-- ================= SIGNAL RADAR DETECTION HERO ================= -->
      <div id="signalRadarHero" class="space-y-3">
        <div class="radar-eyebrow" id="heroEyebrow">// scanning room for attendees...</div>

        <div class="radar-wrap" id="radarWrap">
          <div class="radar-ring"></div>
          <div class="radar-ring"></div>
          <div class="radar-ring"></div>
          <div class="radar-ring"></div>
          <div class="radar-sweep"></div>
        </div>

        <h1 class="radar-title text-white tracking-tight" id="heroTitle">
          The right person is <em>ten feet away.</em>
        </h1>
        <p class="radar-sub text-xs sm:text-sm" id="heroSub">
          <span class="block font-bold text-white text-base sm:text-lg mb-1">Cross Paths with Purpose</span>
          <span class="block text-slate-400 text-xs">For every meaningful acquaintance begins with intent.</span>
        </p>
      </div>

      <!-- Action Button: Opens Sign In Modal Popup -->
      <div class="pb-2">
        <button onclick="openAuthModal('login')" class="inline-flex items-center space-x-2 bg-gradient-to-r from-violet-600 via-indigo-600 to-emerald-600 hover:from-violet-500 hover:to-emerald-500 text-white font-extrabold py-3.5 px-8 rounded-2xl transition shadow-xl shadow-indigo-600/40 transform hover:scale-105 text-xs tracking-wider uppercase">
          <span>Enter Event Portal & Sign In</span>
          <span>→</span>
        </button>
      </div>
    </div>

    <!-- AUTH CREDENTIALS MODAL POPUP OVERLAY -->
    <div id="authModalOverlay" onclick="if(event.target === this) closeAuthModal()" class="fixed inset-0 z-[200] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 hidden">
      <div class="relative max-w-md w-full animate-fadeIn">
        
        <!-- Close Modal Button -->
        <button onclick="closeAuthModal()" class="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold flex items-center justify-center z-10 border border-slate-700 shadow-xl transition">
          ✕
        </button>

        <!-- Auth Card -->
        <div id="portalAuthCard" class="glass p-6 sm:p-7 rounded-3xl border border-slate-700/60 glow-indigo text-left space-y-5">
          
          <!-- Tab Switcher: Sign In vs Create Account -->
          <div class="bg-slate-950 p-1 rounded-xl flex space-x-1 border border-slate-800 text-xs font-semibold">
            <button id="gateTabLogin" onclick="switchGateAuthMode('login')" class="flex-1 py-2.5 rounded-lg transition bg-indigo-600 text-white shadow-md flex items-center justify-center space-x-1">
              <span>Sign In</span>
            </button>
            <button id="gateTabRegister" onclick="switchGateAuthMode('register')" class="flex-1 py-2.5 rounded-lg transition text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center space-x-1">
              <span>Create Account</span>
            </button>
          </div>

          <!-- 1. GATE LOGIN FORM -->
          <form id="gateLoginForm" onsubmit="handleGateLoginSubmit(event)" class="space-y-4 text-xs">
            <div class="space-y-1">
              <h3 class="text-base font-bold text-white">Welcome Back</h3>
              <p class="text-[11px] text-slate-400">Sign in with your registered email and password.</p>
            </div>

            <div>
              <label class="block text-slate-300 font-semibold mb-1">Email Address</label>
              <input type="email" id="gate_login_email" placeholder="e.g. pavan123@gmail.com or elena@neuralflow.ai" required class="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500 font-mono">
            </div>

            <div>
              <label class="block text-slate-300 font-semibold mb-1">Password</label>
              <input type="password" id="gate_login_password" placeholder="Enter your password..." required class="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500 font-mono">
            </div>

            <button type="submit" class="w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-bold py-3.5 px-6 rounded-xl transition shadow-xl shadow-indigo-600/30 flex items-center justify-center space-x-2 text-xs">
              <span>Sign In to Event Portal</span>
              <span>→</span>
            </button>
          </form>

          <!-- 2. GATE REGISTER FORM -->
          <form id="gateRegisterForm" onsubmit="handleGateRegisterSubmit(event)" class="space-y-3 text-xs hidden">
            <div class="space-y-1">
              <h3 class="text-base font-bold text-white">Create Event Badge</h3>
              <p class="text-[11px] text-slate-400">Register your profile for AI matching and QR badge generation.</p>
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block text-slate-300 font-semibold mb-1">Full Name</label>
                <input type="text" id="gate_reg_name" placeholder="e.g. Alex Rostova" required class="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label class="block text-slate-300 font-semibold mb-1">Email Address</label>
                <input type="email" id="gate_reg_email" placeholder="alex@neuralflow.ai" required class="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500">
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block text-slate-300 font-semibold mb-1">Password</label>
                <input type="password" id="gate_reg_password" placeholder="e.g. secret123" required class="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label class="block text-slate-300 font-semibold mb-1">Role / Title</label>
                <input type="text" id="gate_reg_role" placeholder="e.g. Founder / CEO" required class="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500">
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block text-slate-300 font-semibold mb-1">Company</label>
                <input type="text" id="gate_reg_company" placeholder="e.g. Apex Ventures" required class="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label class="block text-slate-300 font-semibold mb-1">Industry</label>
                <select id="gate_reg_industry" class="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500">
                  <option value="Artificial Intelligence">Artificial Intelligence</option>
                  <option value="Venture Capital">Venture Capital</option>
                  <option value="FinTech">FinTech</option>
                  <option value="DeepTech">DeepTech</option>
                  <option value="Developer Tools">Developer Tools</option>
                </select>
              </div>
            </div>

            <button type="submit" class="w-full bg-gradient-to-r from-emerald-600 via-indigo-600 to-violet-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-bold py-3.5 px-6 rounded-xl transition shadow-xl shadow-emerald-600/30 flex items-center justify-center space-x-2 text-xs">
              <span>Create Account & Enter Portal</span>
              <span>→</span>
            </button>
          </form>

        </div>
      </div>
    </div>

      <!-- Feature Pill Badges -->
      <div class="grid grid-cols-3 gap-2 text-[10px] text-slate-400 font-mono">
        <div class="bg-slate-950/60 border border-slate-800 p-2 rounded-xl">Jaccard AI Scoring</div>
        <div class="bg-slate-950/60 border border-slate-800 p-2 rounded-xl">In-Person QR Badge</div>
        <div class="bg-slate-950/60 border border-slate-800 p-2 rounded-xl">AI Follow-Up Drafts</div>
      </div>
    </div>
  </div>

  <!-- ==================== INSIDE EVENT PORTAL DASHBOARD ==================== -->
  <div id="app-dashboard" class="flex-1 flex flex-col md:flex-row min-h-screen hidden">

    <!-- LEFT VERTICAL SIDEBAR -->
    <aside class="w-full md:w-64 bg-slate-950/90 border-b md:border-b-0 md:border-r border-slate-800/80 flex flex-col justify-between p-4 md:sticky md:top-0 md:h-screen z-40 select-none">
      <div class="space-y-5">
        <!-- Logo Branding (Clickable to return to Signal Radar Page) -->
        <button onclick="exitPortalToGate()" title="Return to Signal Radar Hero" class="flex items-center space-x-3 px-2 pt-1 group cursor-pointer hover:opacity-90 transition text-left w-full">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center font-black text-xl text-white shadow-lg shadow-indigo-600/40 group-hover:scale-105 transition">
            ∞
          </div>
          <div>
            <h1 class="text-base font-bold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent group-hover:text-indigo-300 transition">
              CONVERGE
            </h1>
            <p class="text-[9px] text-indigo-300 font-semibold tracking-wider uppercase">WHERE PROFESSIONALS MEET</p>
          </div>
        </button>

        <!-- User Profile Button (Pops Up My Badge Modal) -->
        <button onclick="openMyBadgeModal()" class="w-full bg-slate-900/90 hover:bg-indigo-950/60 p-3 rounded-2xl border border-slate-800/90 hover:border-indigo-500/50 transition flex items-center space-x-3 text-left group shadow-md">
          <div class="w-9 h-9 rounded-full bg-indigo-600/30 group-hover:bg-indigo-600/50 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-bold text-xs shadow-inner">
            P
          </div>
          <div class="overflow-hidden flex-1">
            <p class="text-[10px] text-indigo-400 font-bold tracking-wide uppercase">My Profile & Badge</p>
            <div id="loggedInUserName" class="text-white font-bold text-xs truncate">
              User
            </div>
          </div>
          <span class="text-indigo-400 group-hover:translate-x-0.5 text-xs transition">→</span>
        </button>

        <!-- Vertical Navigation Links -->
        <nav class="space-y-1.5 text-xs">
          <p class="text-[10px] font-bold text-slate-500 uppercase px-3 pb-1 tracking-wider">Navigation Menu</p>
          
          <button onclick="exitPortalToGate()" class="w-full flex items-center space-x-3 px-3.5 py-2 rounded-xl transition text-left font-semibold text-violet-400 hover:text-white hover:bg-violet-950/40 border border-violet-500/20 mb-2">
            <span>📡 Signal Radar</span>
          </button>

          <button onclick="showStep(1)" id="stepTab-1" class="step-tab w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition text-left font-medium text-slate-400 hover:text-white hover:bg-slate-900/80">
            <span>Preferences</span>
          </button>

          <button onclick="showStep(3)" id="stepTab-3" class="step-tab w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition text-left font-medium text-slate-400 hover:text-white hover:bg-slate-900/80">
            <span>See Matches</span>
          </button>

          <button onclick="showStep(4)" id="stepTab-4" class="step-tab w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition text-left font-medium text-slate-400 hover:text-white hover:bg-slate-900/80">
            <span>QR Connect</span>
          </button>

          <button onclick="showStep(5)" id="stepTab-5" class="step-tab w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition text-left font-medium text-slate-400 hover:text-white hover:bg-slate-900/80">
            <span>Notes & Log</span>
          </button>

          <button onclick="showStep(6)" id="stepTab-6" class="step-tab w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition text-left font-medium text-slate-400 hover:text-white hover:bg-slate-900/80">
            <span>AI Follow-Up</span>
          </button>

          <button onclick="showStep(7)" id="stepTab-7" class="step-tab w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition text-left font-medium text-slate-400 hover:text-white hover:bg-slate-900/80">
            <span>Connection Hub</span>
          </button>
        </nav>
      </div>

      <!-- Bottom Actions -->
      <div class="pt-4 border-t border-slate-800/80 text-xs">
        <button id="logoutBtn" onclick="handleLogout()" class="w-full bg-rose-950/50 hover:bg-rose-900/80 text-rose-300 border border-rose-500/40 px-3 py-2.5 rounded-xl transition flex items-center justify-center space-x-1.5 font-semibold">
          <span>🔒 Logout</span>
        </button>
      </div>
    </aside>

    <!-- RIGHT MAIN CONTENT AREA -->
    <div class="flex-1 flex flex-col min-w-0">
      <main class="flex-1 max-w-5xl w-full mx-auto px-4 md:px-8 py-8">

    <!-- STEP 1: PREFERENCES & QUESTIONS (WHAT ARE YOU LOOKING FOR / OFFERS) -->
    <div id="step-1" class="step-content flex flex-col items-center justify-center min-h-[75vh] py-6">
      <div class="max-w-xl w-full glass p-7 sm:p-8 rounded-3xl space-y-6 border border-indigo-500/30 glow-indigo text-left mx-auto">
        <div class="border-b border-slate-800 pb-4 text-center space-y-1">
          <div class="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center text-2xl mx-auto mb-2 shadow-inner">
            🎯
          </div>
          <h2 class="text-2xl font-extrabold text-white tracking-tight">
            Match Preferences & Goals
          </h2>
          <p class="text-xs text-slate-400">Specify what you are looking for and what you offer to calibrate your AI match rankings.</p>
        </div>

        <form id="preferencesForm" onsubmit="savePreferencesAndFindMatches(event)" class="space-y-5 text-xs">
          <div>
            <label class="block text-slate-300 font-semibold mb-1.5 text-xs">What are you looking for? <span class="text-indigo-400 font-normal">(Comma-separated)</span></label>
            <input type="text" id="pref_looking" placeholder="Pre-Seed Funding, Enterprise Pilots, Lead Architect" class="w-full bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-white focus:outline-none focus:border-indigo-500 font-mono">
            <div class="flex flex-wrap items-center justify-center gap-1.5 pt-2.5 text-[10px]">
              <span class="text-slate-400 font-medium">Quick Suggestions:</span>
              <button type="button" onclick="addPrefTag('looking', 'Pre-Seed Funding')" class="bg-indigo-950 text-indigo-300 border border-indigo-700/50 px-2.5 py-1 rounded-lg hover:bg-indigo-900 transition">+ Pre-Seed Funding</button>
              <button type="button" onclick="addPrefTag('looking', 'Enterprise Pilot Customers')" class="bg-indigo-950 text-indigo-300 border border-indigo-700/50 px-2.5 py-1 rounded-lg hover:bg-indigo-900 transition">+ Enterprise Pilots</button>
              <button type="button" onclick="addPrefTag('looking', 'Technical Co-Founder')" class="bg-indigo-950 text-indigo-300 border border-indigo-700/50 px-2.5 py-1 rounded-lg hover:bg-indigo-900 transition">+ Technical Co-Founder</button>
            </div>
          </div>

          <div>
            <label class="block text-slate-300 font-semibold mb-1.5 text-xs">What can you offer? <span class="text-emerald-400 font-normal">(Comma-separated)</span></label>
            <input type="text" id="pref_offering" placeholder="ML Architecture Advice, Angel Investment, Go-To-Market Coaching" class="w-full bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-white focus:outline-none focus:border-indigo-500 font-mono">
            <div class="flex flex-wrap items-center justify-center gap-1.5 pt-2.5 text-[10px]">
              <span class="text-slate-400 font-medium">Quick Suggestions:</span>
              <button type="button" onclick="addPrefTag('offering', 'ML Architecture Advice')" class="bg-emerald-950 text-emerald-300 border border-emerald-700/50 px-2.5 py-1 rounded-lg hover:bg-emerald-900 transition">+ ML Architecture</button>
              <button type="button" onclick="addPrefTag('offering', 'Angel Investment')" class="bg-emerald-950 text-emerald-300 border border-emerald-700/50 px-2.5 py-1 rounded-lg hover:bg-emerald-900 transition">+ Angel Investment</button>
              <button type="button" onclick="addPrefTag('offering', 'FinTech API Consulting')" class="bg-emerald-950 text-emerald-300 border border-emerald-700/50 px-2.5 py-1 rounded-lg hover:bg-emerald-900 transition">+ FinTech API</button>
            </div>
          </div>

          <button type="submit" class="w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-bold py-4 rounded-2xl transition shadow-xl shadow-indigo-600/30 flex items-center justify-center space-x-2 text-xs">
            <span>✨ Save Preferences & View My Badge</span>
            <span>→</span>
          </button>
        </form>
      </div>
    </div>

    <!-- STEP 2: MY PROFILE & PERSONAL QR BADGE -->
    <div id="step-2" class="step-content flex flex-col items-center justify-center min-h-[75vh] py-6 hidden">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center max-w-4xl w-full mx-auto">
        
        <!-- Left Column: Side Profile Information Card -->
        <div class="glass p-6 rounded-3xl space-y-4 border border-indigo-500/30 glow-indigo">
          <div class="border-b border-slate-800 pb-3 flex items-center justify-between">
            <h2 class="text-lg font-bold text-white flex items-center space-x-2">
              <span>👤 Profile Details</span>
            </h2>
            <span class="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-500/40 px-2.5 py-1 rounded-full font-mono font-bold">✓ VERIFIED BADGE</span>
          </div>

          <div id="step1ProfileCard">
            <!-- Dynamically rendered via JS renderProfileCard() -->
          </div>
        </div>

        <!-- Right Column: Personal QR Badge Card -->
        <div id="profileWidgetCard" class="glass p-6 rounded-3xl text-center space-y-4 glow-indigo border border-indigo-500/30">
          <div class="space-y-1">
            <h3 class="text-sm font-bold text-indigo-300 uppercase tracking-wider">YOUR PERSONAL QR BADGE</h3>
            <p class="text-[11px] text-slate-400">Show this QR code to attendees when meeting in person.</p>
          </div>

          <div id="qrBadgeContainer" class="bg-slate-950 p-4 rounded-2xl border border-indigo-500/40 inline-block">
            <div class="w-48 h-48 bg-slate-900 animate-pulse rounded-xl flex items-center justify-center text-slate-500 text-xs">
              Loading Badge...
            </div>
          </div>

          <div id="badgeUserDetails" class="text-left space-y-2 text-xs pt-2 border-t border-slate-800">
            <!-- Rendered via JS -->
          </div>

          <button onclick="showStep(3)" class="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold py-3.5 rounded-xl transition shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2 text-xs">
            <span>See High-Score Matches</span>
            <span>→</span>
          </button>
        </div>

      </div>
    </div>

    <!-- STEP 3: MATCHES LIST -->
    <div id="step-3" class="step-content hidden">
      <div class="max-w-2xl mx-auto space-y-4">
        <div class="glass p-4 rounded-2xl flex items-center justify-between">
          <div>
            <h2 class="text-lg font-bold text-white">Ranked "People You Should Meet" Feed</h2>
            <p class="text-xs text-slate-400" id="matchSubheading">Calculated using multi-vector compatibility scoring</p>
          </div>
          <button onclick="loadMatches()" class="bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 text-xs font-semibold px-3 py-1.5 rounded-lg transition">
            🔄 Recalculate
          </button>
        </div>

        <div id="matchesContainer" class="space-y-4">
          <!-- Rendered dynamically -->
        </div>
      </div>
    </div>

    <!-- STEP 4: QR CONNECT & MODAL SCANNER -->
    <div id="step-4" class="step-content flex flex-col items-center justify-center min-h-[75vh] py-6 hidden">
      <div class="max-w-md w-full mx-auto glass p-7 sm:p-8 rounded-3xl text-center space-y-6 glow-emerald border border-emerald-500/30">
        <div class="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-3xl mx-auto border border-emerald-500/40 animate-pulse shadow-inner">
          
        </div>
        <div>
          <h2 class="text-xl font-bold text-white">Scan & Connect Matched Badge</h2>
          <p class="text-xs text-slate-400 mt-1">Simulate real-world in-person badge camera scan</p>
        </div>

        <!-- Matched Attendee Profile Preview Card -->
        <div id="qrMatchPreviewContainer">
          <!-- Rendered dynamically via renderQrConnectPreview() -->
        </div>

        <div class="space-y-3 text-left">
          <label class="block text-xs font-semibold text-slate-300">Select Met Attendee to Connect:</label>
          <select id="qrScanSelect" onchange="updateQrSelectedUser(this.value)" class="w-full bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-white text-xs focus:outline-none focus:border-emerald-500 font-medium">
            <!-- Populated dynamically -->
          </select>
        </div>

        <button onclick="executeQRConnection()" class="w-full bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-2xl transition shadow-xl shadow-emerald-600/30 flex items-center justify-center space-x-2 text-xs">
          <span>Log Real-World Connection</span>
          <span>→</span>
        </button>
      </div>
    </div>

    <!-- STEP 5: NOTES & LOG -->
    <div id="step-5" class="step-content flex flex-col items-center justify-center min-h-[75vh] py-6 hidden">
      <div id="connectionSuccessWidget" class="max-w-md w-full mx-auto glass p-7 sm:p-8 rounded-3xl space-y-5 border border-emerald-500/30">
        <!-- Rendered dynamically -->
      </div>
    </div>

    <!-- STEP 6: AI FOLLOW-UP GENERATOR -->
    <div id="step-6" class="step-content flex flex-col items-center justify-center min-h-[75vh] py-6 hidden">
      <div id="emailDraftWidget" class="max-w-xl w-full mx-auto glass p-7 sm:p-8 rounded-3xl space-y-5 border border-violet-500/30">
        <!-- Rendered dynamically -->
      </div>
    </div>

    <!-- STEP 7: CONNECTION HUB & HISTORY (MY CONNECTIONS & NOTES) -->
    <div id="step-7" class="step-content hidden">
      <div class="max-w-3xl mx-auto space-y-5">
        <div class="glass p-5 rounded-2xl flex items-center justify-between border border-indigo-500/30 glow-indigo">
          <div>
            <h2 class="text-xl font-bold text-white flex items-center space-x-2">
              <span> My Connections & Meeting Notes</span>
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">All attendees you met and connected with in person, complete with your notes.</p>
          </div>
          <button onclick="renderConnectionsHub()" class="bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 text-xs font-semibold px-3.5 py-2 rounded-xl transition">
            🔄 Refresh List
          </button>
        </div>

        <div id="connectionsHubContainer" class="space-y-4">
          <!-- Rendered dynamically via renderConnectionsHub() -->
        </div>
      </div>
    </div>

  </main>
</div>

  <!-- MY BADGE MODAL -->
  <div id="myBadgeModal" class="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md hidden flex items-center justify-center p-4">
    <div class="glass max-w-md w-full p-6 rounded-3xl border border-indigo-500/40 glow-indigo space-y-4 text-center relative">
      <button onclick="closeMyBadgeModal()" class="absolute top-4 right-4 text-slate-400 hover:text-white text-lg font-bold">✕</button>
      <div class="inline-flex items-center space-x-2 bg-indigo-500/10 text-indigo-300 px-3 py-1 rounded-full text-xs font-semibold border border-indigo-500/30">
        <span>MY PERSONAL EVENT BADGE</span>
      </div>
      <div id="modalQrContainer" class="bg-slate-950 p-4 rounded-2xl border border-indigo-500/40 inline-block">
        <!-- Rendered dynamically -->
      </div>
      <div id="modalUserDetails" class="text-left space-y-2 text-xs pt-2 border-t border-slate-800">
        <!-- Rendered dynamically -->
      </div>
      <div class="flex space-x-2 pt-2">
        <button onclick="closeMyBadgeModal(); showStep(3);" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-xl transition text-xs shadow-md">
          See My Matches →
        </button>
        <button onclick="closeMyBadgeModal()" class="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-4 py-2.5 rounded-xl text-xs">
          Close
        </button>
      </div>
    </div>
  </div>

  <script>
    let allUsers = [];
    let currentUser = null;
    let selectedConnectUser = null;
    let currentConnection = null;
    
    function openAuthModal(mode) {
      if (mode) switchGateAuthMode(mode);
      const overlay = document.getElementById('authModalOverlay');
      if (overlay) overlay.classList.remove('hidden');
    }

    function closeAuthModal() {
      const overlay = document.getElementById('authModalOverlay');
      if (overlay) overlay.classList.add('hidden');
    }

    function switchGateAuthMode(mode) {
      const btnLogin = document.getElementById('gateTabLogin');
      const btnRegister = document.getElementById('gateTabRegister');
      const formLogin = document.getElementById('gateLoginForm');
      const formRegister = document.getElementById('gateRegisterForm');

      if (!btnLogin || !btnRegister || !formLogin || !formRegister) return;

      if (mode === 'login') {
        btnLogin.className = 'flex-1 py-2.5 rounded-lg transition bg-indigo-600 text-white shadow-md flex items-center justify-center space-x-1';
        btnRegister.className = 'flex-1 py-2.5 rounded-lg transition text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center space-x-1';
        formLogin.classList.remove('hidden');
        formRegister.classList.add('hidden');
      } else {
        btnRegister.className = 'flex-1 py-2.5 rounded-lg transition bg-indigo-600 text-white shadow-md flex items-center justify-center space-x-1';
        btnLogin.className = 'flex-1 py-2.5 rounded-lg transition text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center space-x-1';
        formRegister.classList.remove('hidden');
        formLogin.classList.add('hidden');
      }
    }

    async function handleGateLoginSubmit(e) {
      e.preventDefault();
      const loginEmail = document.getElementById('gate_login_email') ? document.getElementById('gate_login_email').value.trim().toLowerCase() : '';
      const password = document.getElementById('gate_login_password') ? document.getElementById('gate_login_password').value.trim() : '';

      if (!allUsers || allUsers.length === 0) {
        try {
          const res = await fetch('/api/profiles');
          const json = await res.json();
          if (json.success && json.data) allUsers = json.data;
        } catch(err) {}
      }

      const match = allUsers.find(u => u.email && u.email.trim().toLowerCase() === loginEmail);

      if (!match) {
        alert('❌ No attendee profile found for email "' + loginEmail + '". Please click "Create Account" to register your badge.');
        return;
      }

      if (match.password && match.password.trim() !== password) {
        alert('❌ Incorrect password for this attendee account. Please check your credentials.');
        return;
      }

      currentUser = match;
      localStorage.setItem('converge_my_profile', JSON.stringify(currentUser));
      updateLoggedInHeader();
      renderProfileCard();
      populateQRScanDropdown();
      closeAuthModal();

      document.getElementById('portal-landing').classList.add('hidden');
      document.getElementById('app-dashboard').classList.remove('hidden');
      showStep(1);
    }

    async function handleGateRegisterSubmit(e) {
      e.preventDefault();
      const payload = {
        name: document.getElementById('gate_reg_name').value,
        email: document.getElementById('gate_reg_email').value,
        password: document.getElementById('gate_reg_password').value,
        role: document.getElementById('gate_reg_role').value,
        company: document.getElementById('gate_reg_company').value,
        industry: document.getElementById('gate_reg_industry').value,
        looking_for: ['Pre-Seed Funding', 'Enterprise Pilot Customers'],
        offering: ['ML Architecture Advice', 'Strategic Partnership'],
        bio: 'Event attendee interested in networking and open innovation.'
      };

      const res = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (json.success) {
        currentUser = json.data.user;
        localStorage.setItem('converge_my_profile', JSON.stringify(currentUser));
        updateLoggedInHeader();
        renderProfileCard();
        populateQRScanDropdown();
        closeAuthModal();

        document.getElementById('portal-landing').classList.add('hidden');
        document.getElementById('app-dashboard').classList.remove('hidden');
        showStep(1);
      } else {
        alert(json.error || 'User already exists. Please sign in.');
        if (json.error && (json.error.includes('already exists') || json.error.includes('Email'))) {
          switchGateAuthMode('login');
          if (document.getElementById('gate_login_email')) {
            document.getElementById('gate_login_email').value = payload.email;
          }
        }
      }
    }

    function exitPortalToGate() {
      if (document.getElementById('app-dashboard')) document.getElementById('app-dashboard').classList.add('hidden');
      if (document.getElementById('portal-landing')) document.getElementById('portal-landing').classList.remove('hidden');
      closeAuthModal();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function initSignalRadar() {
      try {
        const HIT_THRESHOLD = 70;
        const profilesRes = await fetch('/api/profiles');
        const profilesJson = await profilesRes.json();
        if (!profilesJson.success || !profilesJson.data.length) return;

        const targetUser = profilesJson.data[0];
        const matchesRes = await fetch('/api/matches?userId=' + encodeURIComponent(targetUser.id));
        const matchesJson = await matchesRes.json();
        if (!matchesJson.success) return;

        const matches = matchesJson.data.matches;
        const wrap = document.getElementById('radarWrap');
        if (wrap) {
          wrap.querySelectorAll('.blip').forEach(b => b.remove());
          matches.forEach((m, i) => {
            let hash = 0;
            for(let k=0; k<m.user.id.length; k++){ hash = (hash*31 + m.user.id.charCodeAt(k)) >>> 0; }
            const angle = ((hash % 360) + i*47) % 360;
            const radius = 15 + (hash % 32);
            const rad = angle * Math.PI/180;
            const left = 50 + radius*Math.cos(rad);
            const top = 50 + radius*Math.sin(rad);

            const b = document.createElement('div');
            b.className = 'blip' + (m.score >= HIT_THRESHOLD ? ' hit' : '');
            b.style.left = left + '%';
            b.style.top = top + '%';
            b.title = m.user.name + ' — ' + m.score + '% match';
            wrap.appendChild(b);
          });
        }

        const hitCount = matches.filter(m => m.score >= HIT_THRESHOLD).length;
        const eyebrow = document.getElementById('heroEyebrow');
        if (eyebrow) {
          eyebrow.textContent = '// ' + hitCount + ' signal' + (hitCount === 1 ? '' : 's') + ' detected in room';
        }
      } catch(e) {
        console.error('Signal radar init error:', e);
      }
    }

    async function initApp() {
      try {
        initSignalRadar();
        const res = await fetch('/api/profiles');
        const json = await res.json();
        if (json.success && json.data.length > 0) {
          allUsers = json.data;
          
          const savedCustom = localStorage.getItem('converge_my_profile');
          if (savedCustom) {
            try {
              currentUser = JSON.parse(savedCustom);
            } catch(e) {
              currentUser = null;
            }
          } else {
            currentUser = null;
          }

          updateLoggedInHeader();
          renderProfileCard();
          populateQRScanDropdown();
          renderDirectory();
        }
      } catch(e) {
        console.error('Init error:', e);
      }
    }

    function updateLoggedInHeader() {
      const el = document.getElementById('loggedInUserName');
      const logoutBtn = document.getElementById('logoutBtn');
      if (!el) return;
      if (currentUser && currentUser.name) {
        el.innerHTML = \`<span class="text-indigo-300 font-bold">👤 \${currentUser.name}</span>\`;
        if (logoutBtn) logoutBtn.classList.remove('hidden');
      } else {
        el.innerHTML = \`<span class="text-amber-400 font-medium">Guest (Register Below)</span>\`;
        if (logoutBtn) logoutBtn.classList.add('hidden');
      }
    }

    function switchAuthMode(mode) {
      const btnSignup = document.getElementById('authTabSignup');
      const btnLogin = document.getElementById('authTabLogin');
      const formSignup = document.getElementById('profileForm');
      const formLogin = document.getElementById('loginForm');

      if (!btnSignup || !btnLogin || !formSignup || !formLogin) return;

      if (mode === 'signup') {
        btnSignup.className = 'flex-1 py-2 rounded-lg font-bold transition bg-indigo-600 text-white shadow-md flex items-center justify-center space-x-1';
        btnLogin.className = 'flex-1 py-2 rounded-lg font-medium transition text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center space-x-1';
        formSignup.classList.remove('hidden');
        formLogin.classList.add('hidden');
      } else {
        btnLogin.className = 'flex-1 py-2 rounded-lg font-bold transition bg-indigo-600 text-white shadow-md flex items-center justify-center space-x-1';
        btnSignup.className = 'flex-1 py-2 rounded-lg font-medium transition text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center space-x-1';
        formLogin.classList.remove('hidden');
        formSignup.classList.add('hidden');
      }
    }

    async function handleLoginSubmit(e) {
      e.preventDefault();
      const loginEmail = document.getElementById('login_email') ? document.getElementById('login_email').value.trim().toLowerCase() : '';
      const password = document.getElementById('login_password') ? document.getElementById('login_password').value.trim() : '';

      if (!allUsers || allUsers.length === 0) {
        try {
          const res = await fetch('/api/profiles');
          const json = await res.json();
          if (json.success && json.data) allUsers = json.data;
        } catch(err) {}
      }

      const match = allUsers.find(u => u.email && u.email.trim().toLowerCase() === loginEmail);

      if (!match) {
        alert(\`❌ No attendee profile found for email "\${loginEmail}". Please switch to "Create Account".\`);
        return;
      }

      if (match.password && match.password.trim() !== password) {
        alert('❌ Incorrect password for this attendee account. Please check your credentials.');
        return;
      }

      currentUser = match;
      localStorage.setItem('converge_my_profile', JSON.stringify(currentUser));
      updateLoggedInHeader();
      renderProfileCard();
      populateQRScanDropdown();
      openMyBadgeModal();
      alert(\`Welcome back, \${currentUser.name}! You are logged into your attendee badge.\`);
      
      setTimeout(() => {
        showStep(2);
      }, 1000);
    }

    function handleLogout() {
      localStorage.removeItem('converge_my_profile');
      currentUser = null;
      selectedConnectUser = null;
      currentConnection = null;
      connectedUserIds = new Set();

      if (document.getElementById('gateLoginForm')) document.getElementById('gateLoginForm').reset();
      if (document.getElementById('gateRegisterForm')) document.getElementById('gateRegisterForm').reset();

      updateLoggedInHeader();
      switchGateAuthMode('login');

      document.getElementById('app-dashboard').classList.add('hidden');
      document.getElementById('portal-landing').classList.remove('hidden');
    }

    async function renderProfileCard() {
      const sideCard = document.getElementById('step1ProfileCard');
      const badgeContainer = document.getElementById('qrBadgeContainer');
      const badgeDetails = document.getElementById('badgeUserDetails');

      if (!currentUser) {
        if (sideCard) {
          sideCard.innerHTML = \`
            <div class="text-center py-8 space-y-3">
              <div class="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-2xl text-slate-600">👤</div>
              <p class="text-xs text-slate-400">No profile active. Please sign in on the entrance gate.</p>
              <button onclick="exitPortalToGate()" class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-4 py-2 rounded-xl font-semibold transition">🔑 Sign In on Entrance Gate</button>
            </div>
          \`;
        }
        if (badgeContainer) {
          badgeContainer.innerHTML = \`
            <div class="w-48 h-48 bg-slate-950 border border-amber-500/30 rounded-xl flex flex-col items-center justify-center p-4 text-center text-slate-400 text-xs space-y-2">
              <span class="text-3xl">🎴</span>
              <p class="font-bold text-amber-300">No Profile Active</p>
              <p class="text-[10px] text-slate-400">Sign in to load your personal QR badge.</p>
            </div>
          \`;
        }
        if (badgeDetails) badgeDetails.innerHTML = '<p class="text-xs text-slate-500 text-center">No profile logged in.</p>';
        return;
      }

      // Fetch QR Code Data URL for Personal Badge
      try {
        const qrRes = await fetch(\`/api/qr?text=\${encodeURIComponent(currentUser.qr_code_id)}\`);
        const qrJson = await qrRes.json();
        if (badgeContainer) {
          badgeContainer.innerHTML = \`
            <img src="\${qrJson.dataUrl}" alt="Badge QR" class="w-48 h-48 rounded-xl shadow-lg border border-indigo-500/40 p-1 bg-slate-950 mx-auto" />
            <p class="text-[10px] text-slate-400 font-mono mt-2">\${currentUser.qr_code_id}</p>
          \`;
        }
      } catch(e) {}

      if (sideCard) {
        sideCard.innerHTML = \`
          <div class="space-y-4 text-xs">
            <div class="flex items-center space-x-3.5 bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800">
              <div class="relative group">
                <img id="myAvatarImg" src="\${currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}" class="w-14 h-14 rounded-full border border-indigo-500/40 object-cover shadow-md" />
                <label for="avatarFileInput" class="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center text-[10px] text-white opacity-0 group-hover:opacity-100 cursor-pointer font-bold transition">
                  📷 Edit
                </label>
              </div>
              <div class="flex-1">
                <h3 class="font-bold text-white text-base flex items-center space-x-1">
                  <span>\${currentUser.name}</span>
                </h3>
                <p class="text-indigo-400 font-semibold">\${currentUser.role || 'Attendee'} @ \${currentUser.company || 'Independent'}</p>
                <p class="text-slate-400 font-mono text-[11px]">\${currentUser.industry || 'Technology'}</p>
              </div>
            </div>

            <!-- Upload Photo Action Bar -->
            <div class="flex items-center justify-between bg-slate-950/40 p-2.5 rounded-2xl border border-slate-800/80 text-xs">
              <span class="text-slate-400 text-[11px] font-medium">Profile Photo:</span>
              <div class="flex items-center space-x-2">
                <label for="avatarFileInput" class="bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 text-[11px] font-semibold px-3 py-1.5 rounded-xl cursor-pointer transition flex items-center space-x-1">
                  <span>📷 Upload Photo</span>
                </label>
                <button onclick="resetDefaultAvatar()" class="bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl transition">
                  🔄 Default Avatar
                </button>
              </div>
              <input type="file" id="avatarFileInput" accept="image/*" onchange="handleAvatarUpload(event)" class="hidden">
            </div>

            <div class="space-y-2.5 bg-slate-950/40 p-3.5 rounded-2xl border border-slate-800/80">
              <p class="text-slate-300"><span class="text-indigo-400 font-bold">Email Address:</span> \${currentUser.email || 'N/A'}</p>
              <p class="text-slate-300"><span class="text-indigo-400 font-bold">NEEDS:</span> \${(currentUser.looking_for || []).join(', ') || 'None specified'}</p>
              <p class="text-slate-300"><span class="text-emerald-400 font-bold">OFFERS:</span> \${(currentUser.offering || []).join(', ') || 'None specified'}</p>
              \${currentUser.bio ? \`<p class="text-slate-300 font-light pt-1 italic border-t border-slate-800/60">"\${currentUser.bio}"</p>\` : ''}
            </div>
          </div>
        \`;
      }

      if (badgeDetails) {
        badgeDetails.innerHTML = \`
          <div class="flex items-center space-x-3">
            <img src="\${currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}" class="w-10 h-10 rounded-full border border-indigo-500/40 object-cover" />
            <div>
              <h4 class="font-bold text-white text-xs">\${currentUser.name}</h4>
              <p class="text-indigo-400 text-[11px]">\${currentUser.role} • \${currentUser.company}</p>
            </div>
          </div>
        \`;
      }
    }

    function handleAvatarUpload(event) {
      const file = event.target.files && event.target.files[0];
      if (!file || !currentUser) return;

      const reader = new FileReader();
      reader.onload = function(e) {
        const dataUrl = e.target.result;
        currentUser.avatar = dataUrl;
        localStorage.setItem('converge_my_profile', JSON.stringify(currentUser));
        renderProfileCard();

        const uIdx = allUsers.findIndex(u => u.id === currentUser.id);
        if (uIdx !== -1) allUsers[uIdx].avatar = dataUrl;
      };
      reader.readAsDataURL(file);
    }

    function resetDefaultAvatar() {
      if (!currentUser) return;
      currentUser.avatar = \`https://api.dicebear.com/7.x/bottts/svg?seed=\${encodeURIComponent(currentUser.name || 'Converge')}\`;
      localStorage.setItem('converge_my_profile', JSON.stringify(currentUser));
      renderProfileCard();

      const uIdx = allUsers.findIndex(u => u.id === currentUser.id);
      if (uIdx !== -1) allUsers[uIdx].avatar = currentUser.avatar;
    }

    async function openMyBadgeModal() {
      if (!currentUser) {
        alert('Please register your profile on Step 1 to generate your badge!');
        showStep(1);
        return;
      }

      const qrRes = await fetch(\`/api/qr?text=\${encodeURIComponent(currentUser.qr_code_id)}\`);
      const qrJson = await qrRes.json();

      document.getElementById('modalQrContainer').innerHTML = \`
        <img src="\${qrJson.dataUrl}" alt="Badge QR" class="w-48 h-48 rounded-lg shadow-lg border border-indigo-500/40 p-1 bg-slate-950 mx-auto" />
        <p class="text-[10px] text-slate-500 font-mono mt-2">\${currentUser.qr_code_id}</p>
      \`;

      document.getElementById('modalUserDetails').innerHTML = \`
        <div class="flex items-center space-x-3 mb-2">
          <img src="\${currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}" class="w-12 h-12 rounded-full border border-indigo-500/40 object-cover" />
          <div>
            <h4 class="font-bold text-white text-sm">\${currentUser.name}</h4>
            <p class="text-indigo-400 text-xs">\${currentUser.role} @ \${currentUser.company}</p>
            <p class="text-slate-400 text-[11px]">\${currentUser.industry}</p>
          </div>
        </div>
        <div class="text-xs space-y-1 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
          <p><span class="text-indigo-400 font-semibold">NEEDS:</span> \${(currentUser.looking_for || []).join(', ')}</p>
          <p><span class="text-emerald-400 font-semibold">OFFERS:</span> \${(currentUser.offering || []).join(', ')}</p>
          \${currentUser.bio ? \`<p class="text-slate-300 font-light pt-1">"\${currentUser.bio}"</p>\` : ''}
        </div>
      \`;

      document.getElementById('myBadgeModal').classList.remove('hidden');
    }

    function closeMyBadgeModal() {
      document.getElementById('myBadgeModal').classList.add('hidden');
    }

    async function handleCreateProfile(e) {
      e.preventDefault();
      const payload = {
        name: document.getElementById('p_name').value,
        email: document.getElementById('p_email') ? document.getElementById('p_email').value : '',
        password: document.getElementById('p_password') ? document.getElementById('p_password').value : '',
        role: document.getElementById('p_role').value,
        company: document.getElementById('p_company').value,
        industry: document.getElementById('p_industry').value,
        looking_for: document.getElementById('p_looking').value.split(',').map(s => s.trim()).filter(Boolean),
        offering: document.getElementById('p_offering').value.split(',').map(s => s.trim()).filter(Boolean),
        bio: document.getElementById('p_bio').value,
      };

      const res = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (json.success) {
        currentUser = json.data.user;
        localStorage.setItem('converge_my_profile', JSON.stringify(currentUser));
        updateLoggedInHeader();
        renderProfileCard();
        populateQRScanDropdown();
        openMyBadgeModal();

        if (json.data.isExisting) {
          alert(\`Welcome back, \${currentUser.name}! You have logged into your existing event badge.\`);
        }

        setTimeout(() => {
          showStep(2);
        }, 1200);
      } else {
        alert(json.error || 'An account with this Email already exists. Please log in.');
        if (json.error && (json.error.includes('already exists') || json.error.includes('Email'))) {
          switchAuthMode('login');
          if (document.getElementById('login_email')) {
            document.getElementById('login_email').value = payload.email;
          }
        }
      }
    }

    async function loadMatches() {
      const container = document.getElementById('matchesContainer');
      if (!container) return;

      if (!allUsers || allUsers.length === 0) {
        try {
          const resUsers = await fetch('/api/profiles');
          const jsonUsers = await resUsers.json();
          if (jsonUsers.success && jsonUsers.data) allUsers = jsonUsers.data;
        } catch(e) {}
      }

      const targetId = (currentUser && currentUser.id) ? currentUser.id : (allUsers[0] ? allUsers[0].id : 'usr_001');
      try {
        const res = await fetch(\`/api/matches?userId=\${encodeURIComponent(targetId)}\`);
        const json = await res.json();

        let matchesList = (json.success && json.data && json.data.matches && json.data.matches.length > 0) ? json.data.matches : [];
        if (matchesList.length === 0 && allUsers.length > 0) {
          matchesList = allUsers.filter(u => !currentUser || u.id !== currentUser.id).map(c => ({
            user: c,
            score: 88,
            primaryReason: \`High synergy based on complementary skills and background in \${c.industry}.\`
          }));
        }

        const validMatches = matchesList.filter(m => m && m.user && m.user.name);

        if (validMatches.length === 0) {
          container.innerHTML = '<p class="text-slate-400 text-xs text-center py-6">No matches available right now. Click Recalculate above.</p>';
          return;
        }

        container.innerHTML = validMatches.map((m) => {
          const u = m.user;
          const isConnected = connectedUserIds.has(u.id);
          const avatarUrl = u.avatar || \`https://api.dicebear.com/7.x/bottts/svg?seed=\${encodeURIComponent(u.name)}\`;
          
          let formattedReason = (m.primaryReason || '')
            .replace(/\\*\\*(.*?)\\*\\*/g, '<strong class="text-white font-bold underline decoration-emerald-500/60">$1</strong>')
            .replace(/\\*(.*?)\\*/g, '<span class="text-indigo-300 italic font-medium">$1</span>');

          return \`
          <div class="glass p-5 rounded-2xl space-y-3 relative border border-slate-800 hover:border-indigo-500/40 transition">
            <div class="flex items-start justify-between">
              <div class="flex items-center space-x-3">
                <img src="\${avatarUrl}" class="w-12 h-12 rounded-full border border-indigo-500/40 object-cover" />
                <div>
                  <h3 class="font-bold text-white text-base">\${u.name}</h3>
                  <p class="text-indigo-400 text-xs">\${u.role || 'Attendee'} @ \${u.company || 'Independent'}</p>
                  <p class="text-slate-400 text-[11px]">\${u.industry || 'Technology'}</p>
                </div>
              </div>
              <div class="text-right">
                <span class="bg-gradient-to-r from-emerald-500 to-indigo-600 px-2.5 py-1 rounded-full text-white font-bold text-xs shadow-md">
                  \${m.score || 85}% Match
                </span>
              </div>
            </div>

            <div class="bg-indigo-950/40 border border-indigo-500/20 rounded-xl p-3 text-xs text-indigo-200 leading-relaxed">
              💡 <span class="font-semibold text-white">Why meet:</span> \${formattedReason}
            </div>

            <p class="text-xs text-slate-300 leading-relaxed font-light">"\${u.bio || 'Event attendee interested in networking and open innovation.'}"</p>

            <div class="flex justify-end pt-2">
              <button onclick="startQRScanWith('\${u.id}')" class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-md transition flex items-center space-x-1">
                <span>📷 Connect via QR Badge</span>
              </button>
            </div>
          </div>
        \`;
        }).join('');
      } catch(e) {
        console.error('Error loading matches:', e);
      }
    }

    function switchMatchView(mode) {
      const btnMatches = document.getElementById('viewTabMatches');
      const btnDir = document.getElementById('viewTabDirectory');
      const viewMatches = document.getElementById('matchesContainer');
      const viewDir = document.getElementById('directoryContainer');

      if (!btnMatches || !btnDir || !viewMatches || !viewDir) return;

      if (mode === 'matches') {
        btnMatches.className = 'flex-1 py-2 px-3 rounded-xl font-bold transition bg-indigo-600 text-white shadow-md flex items-center justify-center space-x-1';
        btnDir.className = 'flex-1 py-2 px-3 rounded-xl font-medium transition text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center space-x-1';
        viewMatches.classList.remove('hidden');
        viewDir.classList.add('hidden');
        loadMatches();
      } else {
        btnDir.className = 'flex-1 py-2 px-3 rounded-xl font-bold transition bg-indigo-600 text-white shadow-md flex items-center justify-center space-x-1';
        btnMatches.className = 'flex-1 py-2 px-3 rounded-xl font-medium transition text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center space-x-1';
        viewDir.classList.remove('hidden');
        viewMatches.classList.add('hidden');
        renderDirectory();
      }
    }

    async function renderDirectory() {
      const container = document.getElementById('directoryList');
      if (!container) return;

      if (!allUsers || allUsers.length === 0) {
        try {
          const res = await fetch('/api/profiles');
          const json = await res.json();
          if (json.success && json.data) allUsers = json.data;
        } catch(e) {}
      }

      const searchVal = (document.getElementById('dirSearchInput') ? document.getElementById('dirSearchInput').value : '').toLowerCase().trim();
      const indVal = document.getElementById('dirIndustrySelect') ? document.getElementById('dirIndustrySelect').value : 'ALL';

      const filtered = allUsers.filter(u => {
        const matchesSearch = !searchVal || 
          u.name.toLowerCase().includes(searchVal) || 
          u.role.toLowerCase().includes(searchVal) || 
          u.company.toLowerCase().includes(searchVal) ||
          (u.looking_for || []).some(t => t.toLowerCase().includes(searchVal)) ||
          (u.offering || []).some(t => t.toLowerCase().includes(searchVal));

        const matchesInd = indVal === 'ALL' || u.industry === indVal;
        return matchesSearch && matchesInd;
      });

      const countBadge = document.getElementById('directoryCountBadge');
      if (countBadge) countBadge.innerText = filtered.length + ' Attendees';

      if (filtered.length === 0) {
        container.innerHTML = '<p class="text-slate-400 text-xs col-span-2 text-center py-6">No attendee names match your search filter.</p>';
        return;
      }

      container.innerHTML = filtered.map(u => {
        const isConnected = connectedUserIds.has(u.id);
        const isSelf = currentUser && u.id === currentUser.id;

        return \`
          <div class="glass p-4 rounded-2xl space-y-3 border border-slate-800 hover:border-indigo-500/40 transition">
            <div class="flex items-start justify-between">
              <div class="flex items-center space-x-3">
                <img src="\${u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}" class="w-11 h-11 rounded-full border border-indigo-500/40 object-cover" />
                <div>
                  <h3 class="font-bold text-white text-sm flex items-center space-x-1">
                    <span>\${u.name}</span>
                    \${isSelf ? '<span class="text-[9px] bg-indigo-950 text-indigo-300 border border-indigo-500/40 px-1.5 py-0.5 rounded font-mono">YOU</span>' : ''}
                  </h3>
                  <p class="text-indigo-400 text-xs">\${u.role} @ \${u.company}</p>
                  <p class="text-slate-400 text-[11px] font-mono">\${u.industry}</p>
                </div>
              </div>
            </div>

            <div class="text-[11px] space-y-1 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
              <p><span class="text-indigo-400 font-semibold">NEEDS:</span> \${(u.looking_for || []).join(', ')}</p>
              <p><span class="text-emerald-400 font-semibold">OFFERS:</span> \${(u.offering || []).join(', ')}</p>
            </div>

            <div class="flex justify-end pt-1">
              \${isSelf ? \`
                <span class="text-[11px] text-slate-500 font-mono">Your Logged-In Badge</span>
              \` : isConnected ? \`
                <div class="flex items-center space-x-2">
                  <span class="bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold px-2.5 py-1 rounded-lg">
                    ✓ Connected
                  </span>
                  <button onclick="viewConnectionFor('\${u.id}')" class="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-2.5 py-1 rounded-lg font-semibold border border-slate-700">
                    📝 Notes
                  </button>
                </div>
              \` : \`
                <button onclick="startQRScanWith('\${u.id}')" class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition shadow-md">
                  📷 Connect via QR
                </button>
              \`}
            </div>
          </div>
        \`;
      }).join('');
    }

    function renderQrConnectPreview() {
      const container = document.getElementById('qrMatchPreviewContainer');
      if (!container) return;

      if (!selectedConnectUser) {
        container.innerHTML = '<p class="text-xs text-slate-400 text-center py-2">Select an attendee below to connect.</p>';
        return;
      }

      const avatar = selectedConnectUser.avatar || \`https://api.dicebear.com/7.x/bottts/svg?seed=\${encodeURIComponent(selectedConnectUser.name)}\`;
      container.innerHTML = \`
        <div class="bg-slate-950/80 p-3.5 rounded-2xl border border-emerald-500/40 flex items-center space-x-3 text-xs shadow-md">
          <img src="\${avatar}" class="w-12 h-12 rounded-full border border-emerald-500/50 object-cover" />
          <div class="flex-1 text-left">
            <div class="flex items-center justify-between">
              <h4 class="font-bold text-white text-sm">\${selectedConnectUser.name}</h4>
              <span class="bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[10px] px-2 py-0.5 rounded font-mono font-bold">MATCHED ATTENDEE</span>
            </div>
            <p class="text-indigo-400 font-medium text-xs">\${selectedConnectUser.role} @ \${selectedConnectUser.company}</p>
            <p class="text-slate-400 text-[11px] font-mono">\${selectedConnectUser.industry || 'Technology'}</p>
          </div>
        </div>
      \`;
    }

    function updateQrSelectedUser(userId) {
      const found = allUsers.find(u => u.id === userId);
      if (found) {
        selectedConnectUser = found;
        renderQrConnectPreview();
      }
    }

    function populateQRScanDropdown() {
      const sel = document.getElementById('qrScanSelect');
      if (!sel) return;
      
      const candidates = allUsers.filter(u => !currentUser || u.id !== currentUser.id);
      if (candidates.length === 0) {
        sel.innerHTML = '<option value="">(No attendee matches available)</option>';
        sel.disabled = true;
        selectedConnectUser = null;
      } else {
        sel.disabled = false;
        sel.innerHTML = candidates.map(c => \`<option value="\${c.id}">\${c.name} (\${c.role} - \${c.company})</option>\`).join('');
        if (!selectedConnectUser) {
          selectedConnectUser = candidates[0];
        } else {
          sel.value = selectedConnectUser.id;
        }
      }
      renderQrConnectPreview();
    }

    function renderPreferencesStep() {
      if (!currentUser) return;
      const lookingInput = document.getElementById('pref_looking');
      const offeringInput = document.getElementById('pref_offering');
      if (lookingInput) lookingInput.value = (currentUser.looking_for || []).join(', ');
      if (offeringInput) offeringInput.value = (currentUser.offering || []).join(', ');
    }

    function addPrefTag(type, tag) {
      const input = document.getElementById(type === 'looking' ? 'pref_looking' : 'pref_offering');
      if (!input) return;
      const current = input.value.split(',').map(s => s.trim()).filter(Boolean);
      if (!current.includes(tag)) {
        current.push(tag);
        input.value = current.join(', ');
      }
    }

    async function savePreferencesAndFindMatches(e) {
      if (e) e.preventDefault();
      const looking = document.getElementById('pref_looking') ? document.getElementById('pref_looking').value.split(',').map(s => s.trim()).filter(Boolean) : [];
      const offering = document.getElementById('pref_offering') ? document.getElementById('pref_offering').value.split(',').map(s => s.trim()).filter(Boolean) : [];

      if (currentUser) {
        currentUser.looking_for = looking;
        currentUser.offering = offering;
        localStorage.setItem('converge_my_profile', JSON.stringify(currentUser));
        renderProfileCard();
      }

      showStep(2);
    }

    function startQRScanWith(targetUserId) {
      const target = allUsers.find(u => u.id === targetUserId);
      if (target) {
        selectedConnectUser = target;
        populateQRScanDropdown();
        if (document.getElementById('qrScanSelect')) {
          document.getElementById('qrScanSelect').value = target.id;
        }
        renderQrConnectPreview();
        showStep(4);
      }
    }

    function viewConnectionFor(targetUserId) {
      const target = allUsers.find(u => u.id === targetUserId);
      if (target) {
        selectedConnectUser = target;
        renderNotesWidget();
        showStep(5);
      }
    }

    async function executeQRConnection() {
      const sel = document.getElementById('qrScanSelect');
      if (!sel || !sel.value) {
        alert('No unconnected attendee selected.');
        return;
      }
      const targetId = sel.value;
      selectedConnectUser = allUsers.find(u => u.id === targetId);
      if (!selectedConnectUser) return;

      const res = await fetch('/api/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scannerUserId: currentUser.id,
          scannedQrCodeId: selectedConnectUser.qr_code_id,
        })
      });

      const json = await res.json();
      if (json.success) {
        currentConnection = json.data.connection;
        connectedUserIds.add(selectedConnectUser.id);
        populateQRScanDropdown();
        renderNotesWidget();
        showStep(5);
      }
    }

    function renderNotesWidget() {
      const container = document.getElementById('connectionSuccessWidget');
      container.innerHTML = \`
        <div class="text-center mb-4">
          <div class="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 mb-2 border border-emerald-500/40 animate-pulse text-2xl">
            🤝
          </div>
          <h3 class="text-xl font-bold text-white">Connection Logged!</h3>
          <p class="text-xs text-slate-400">Verified real-world meetup between \${currentUser.name} and \${selectedConnectUser.name}</p>
        </div>

        <div class="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-3 text-xs">
          <img src="\${selectedConnectUser.avatar}" class="w-10 h-10 rounded-full border border-indigo-500/40" />
          <div>
            <h4 class="font-bold text-white">\${selectedConnectUser.name}</h4>
            <p class="text-indigo-400 text-[11px]">\${selectedConnectUser.role} @ \${selectedConnectUser.company}</p>
          </div>
        </div>

        <div class="space-y-2 text-xs">
          <div class="flex items-center justify-between">
            <label class="font-semibold text-slate-300 block">📝 Meeting Notes (Quick Spoken / Typed Context):</label>
            <button onclick="saveNotesFromStep5(null)" id="step5SaveBtn" class="text-[11px] bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/30 px-2.5 py-1 rounded-lg transition font-semibold">
              💾 Save Notes
            </button>
          </div>
          <textarea id="liveNoteInput" oninput="handleStep5NoteInput()" rows="3" placeholder="e.g. Discussed $250k seed check, send 10-slide pitch deck by Tuesday..." class="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500 font-sans">\${currentConnection && currentConnection.notes ? currentConnection.notes : ''}</textarea>
        </div>

        <div class="space-y-2 pt-1">
          <button onclick="generateFollowUpFromWidget()" class="w-full bg-gradient-to-r from-violet-600 via-indigo-600 to-emerald-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2 text-xs">
            <span>✨ Auto-Generate AI Follow-Up Draft</span>
            <span>→</span>
          </button>
          
          <button onclick="saveNotesFromStep5(7)" class="w-full bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-semibold py-3 rounded-xl transition shadow-lg shadow-emerald-600/30 flex items-center justify-center space-x-2 text-xs">
            <span>🤝 View in Connection Hub</span>
            <span>→</span>
          </button>

          <button onclick="showStep(3)" class="w-full bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold py-2.5 rounded-xl border border-slate-800 text-xs transition flex items-center justify-center space-x-1">
            <span>↩️ Return to Matches</span>
          </button>
        </div>
      \`;
    }

    function handleStep5NoteInput() {
      const val = document.getElementById('liveNoteInput') ? document.getElementById('liveNoteInput').value : '';
      if (currentConnection) {
        currentConnection.notes = val;
      }
    }

    async function saveNotesFromStep5(targetStep) {
      const noteInput = document.getElementById('liveNoteInput');
      const noteVal = noteInput ? noteInput.value : '';
      const saveBtn = document.getElementById('step5SaveBtn');

      if (currentConnection) {
        currentConnection.notes = noteVal;
        if (saveBtn) saveBtn.innerText = '⏳ Saving...';
        try {
          await fetch('/api/notes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ connectionId: currentConnection.id, note: noteVal })
          });
          if (saveBtn) {
            saveBtn.innerText = '✓ Saved!';
            setTimeout(() => { if (saveBtn) saveBtn.innerText = '💾 Save Notes'; }, 2000);
          }
        } catch(e) {}
      }

      if (targetStep) showStep(targetStep);
    }

    async function generateFollowUpFromWidget(tone = 'professional') {
      const noteVal = document.getElementById('liveNoteInput') ? document.getElementById('liveNoteInput').value : '';

      // Save note to connection
      if (currentConnection) {
        await fetch('/api/notes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ connectionId: currentConnection.id, note: noteVal })
        });
      }

      const res = await fetch('/api/generate-followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser.id,
          recipientId: selectedConnectUser.id,
          notes: noteVal,
          tone: tone,
          eventName: 'Tech Open Innovation Summit'
        })
      });

      const json = await res.json();
      if (json.success) {
        renderEmailDraftWidget(json.data.draft, noteVal);
        showStep(6);
      }
    }

    function renderEmailDraftWidget(draft, noteVal) {
      const container = document.getElementById('emailDraftWidget');
      container.innerHTML = \`
        <div class="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
          <div>
            <h3 class="text-lg font-bold text-white">✨ AI Follow-Up Email Draft</h3>
            <p class="text-xs text-slate-400">Personalized for \${selectedConnectUser.name}</p>
          </div>
          <div class="flex space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-[11px]">
            <button onclick="generateFollowUpFromWidget('professional')" class="px-2 py-0.5 rounded text-indigo-300 hover:text-white">Formal</button>
            <button onclick="generateFollowUpFromWidget('casual')" class="px-2 py-0.5 rounded text-indigo-300 hover:text-white">Casual</button>
            <button onclick="generateFollowUpFromWidget('investor_pitch')" class="px-2 py-0.5 rounded text-indigo-300 hover:text-white">Pitch</button>
          </div>
        </div>

        <div class="space-y-2 text-xs">
          <label class="font-semibold text-slate-400 block">SUBJECT:</label>
          <input type="text" id="draftSubject" value="\${draft.subject}" class="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-medium focus:outline-none" />

          <label class="font-semibold text-slate-400 block pt-2">BODY (Editable):</label>
          <textarea id="draftBody" rows="8" class="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 leading-relaxed font-sans focus:outline-none">\${draft.body}</textarea>
        </div>

        \${draft.suggestedActionItems && draft.suggestedActionItems.length > 0 ? \`
          <div class="bg-violet-950/40 border border-violet-500/20 rounded-xl p-3 text-xs space-y-1 my-3">
            <h5 class="font-bold text-violet-300 text-[11px]">📌 Next Steps Checklist:</h5>
            \${draft.suggestedActionItems.map(item => \`<p class="text-slate-300 text-[11px]">✓ \${item}</p>\`).join('')}
          </div>
        \` : ''}

        <div class="flex flex-col sm:flex-row gap-2 pt-3">
          <button onclick="copyDraftToClipboard()" class="flex-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold py-3 px-3 rounded-xl shadow-lg transition text-xs flex items-center justify-center space-x-1">
            <span id="copyBtnText">📋 Copy Email Draft</span>
          </button>
          <a href="mailto:\${selectedConnectUser.email || ''}?subject=\${encodeURIComponent(draft.subject)}&body=\${encodeURIComponent(draft.body)}" class="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-3 py-3 rounded-xl border border-slate-700 text-xs flex items-center justify-center space-x-1">
            <span>✉️ Open Mail</span>
          </a>
          <button onclick="showStep(7)" class="bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-semibold px-4 py-3 rounded-xl shadow-lg transition text-xs flex items-center justify-center space-x-1">
            <span>🤝 View My Connections & Notes →</span>
          </button>
        </div>
      \`;
    }

    function copyDraftToClipboard() {
      const subject = document.getElementById('draftSubject').value;
      const body = document.getElementById('draftBody').value;
      navigator.clipboard.writeText(\`Subject: \${subject}\\n\\n\${body}\`);
      document.getElementById('copyBtnText').innerText = '✓ Copied!';
      setTimeout(() => {
        if (document.getElementById('copyBtnText')) document.getElementById('copyBtnText').innerText = '📋 Copy Email Draft';
      }, 2000);
    }

    async function renderConnectionsHub() {
      const container = document.getElementById('connectionsHubContainer');
      if (!container) return;

      if (!currentUser) {
        container.innerHTML = \`
          <div class="glass p-8 rounded-2xl text-center space-y-3 border border-slate-800">
            <p class="text-sm text-slate-300">Please sign in on the Entrance Gate to view your connected attendees.</p>
            <button onclick="exitPortalToGate()" class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition">🔑 Sign In on Entrance Gate</button>
          </div>
        \`;
        return;
      }

      container.innerHTML = \`
        <div class="glass p-8 rounded-2xl text-center space-y-2 border border-slate-800">
          <div class="w-8 h-8 rounded-full bg-indigo-600/30 text-indigo-400 flex items-center justify-center mx-auto animate-spin">⌛</div>
          <p class="text-xs text-slate-400">Loading your connected attendees & meeting notes...</p>
        </div>
      \`;

      try {
        const res = await fetch(\`/api/connections?userId=\${currentUser.id}\`);
        const json = await res.json();
        
        if (!json.success || !json.data || json.data.length === 0) {
          container.innerHTML = \`
            <div class="glass p-8 rounded-2xl text-center space-y-3 border border-slate-800">
              <span class="text-3xl">🤝</span>
              <h3 class="text-base font-bold text-white">No In-Person Connections Logged Yet</h3>
              <p class="text-xs text-slate-400">Use "QR Connect" in Step 4 to scan an attendee's badge and log your meeting notes.</p>
              <button onclick="showStep(4)" class="bg-gradient-to-r from-emerald-600 to-indigo-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg">
                📸 Scan QR Code Badge Now
              </button>
            </div>
          \`;
          return;
        }

        const connections = json.data;
        
        if (!allUsers || allUsers.length === 0) {
          const resProfiles = await fetch('/api/profiles');
          const jsonProfiles = await resProfiles.json();
          if (jsonProfiles.success) allUsers = jsonProfiles.data;
        }

        container.innerHTML = connections.map(conn => {
          const pId = conn.user_1_id || conn.user_a_id;
          const p2Id = conn.user_2_id || conn.user_b_id;
          const partnerId = pId === currentUser.id ? p2Id : (p2Id === currentUser.id ? pId : (pId || p2Id));
          const partner = allUsers.find(u => u.id === partnerId) || { id: partnerId, name: 'Connected Attendee', role: 'Attendee', company: 'Summit Guest', email: '', avatar: '' };
          
          const rawDate = conn.created_at || conn.connected_at;
          const dateObj = rawDate ? new Date(rawDate) : new Date();
          const formattedDate = (dateObj && !isNaN(dateObj.getTime())) ? dateObj.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Recently';
          const meetingNotes = conn.notes || conn.note || 'No notes recorded during meetup.';

          return \`
            <div class="glass p-5 rounded-2xl space-y-4 border border-slate-800 hover:border-indigo-500/40 transition glow-indigo">
              <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div class="flex items-center space-x-3.5">
                  <img src="\${partner.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}" class="w-12 h-12 rounded-full border border-indigo-500/40 object-cover" />
                  <div>
                    <h3 class="font-bold text-white text-base flex items-center space-x-2">
                      <span>\${partner.name}</span>
                      <span class="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded font-mono font-bold">CONNECTED</span>
                    </h3>
                    <p class="text-indigo-400 text-xs font-medium">\${partner.role} @ \${partner.company}</p>
                    <p class="text-slate-400 text-[11px] font-mono">\${partner.email || 'No email provided'}</p>
                  </div>
                </div>
                <div class="flex items-center space-x-3 text-[11px] text-slate-400 font-mono">
                  <span>📅 Connected: \${formattedDate}</span>
                  <button onclick="deleteConnectionFromHub('\${conn.id}')" class="bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-700/50 text-[11px] font-semibold px-2.5 py-1 rounded-lg transition flex items-center space-x-1">
                    <span>🗑️ Delete</span>
                  </button>
                </div>
              </div>

              <!-- Meeting Notes Display (Recorded in Step 5: Notes & Log) -->
              <div class="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-1">
                <span class="text-indigo-400 font-bold text-[11px] block">📝 Connection Notes (From Notes & Log):</span>
                <p class="text-slate-200 text-xs leading-relaxed font-sans italic">"\${meetingNotes}"</p>
              </div>
            </div>
          \`;
        }).join('');

      } catch(e) {
        console.error('Error rendering connections hub:', e);
      }
    }

    async function deleteConnectionFromHub(connId) {
      if (!confirm('Are you sure you want to remove this connection?')) return;
      try {
        const res = await fetch(\`/api/connections/\${connId}\`, { method: 'DELETE' });
        const json = await res.json();
        if (json.success) {
          renderConnectionsHub();
        }
      } catch(e) {
        alert('Failed to delete connection.');
      }
    }

    function openFollowUpForPartner(partnerId, connectionId) {
      selectedConnectUser = allUsers.find(u => u.id === partnerId);
      if (!selectedConnectUser) return;
      currentConnection = { id: connectionId };
      generateFollowUpFromWidget('professional');
    }

    function showStep(stepNum) {
      document.querySelectorAll('.step-content').forEach(el => el.classList.add('hidden'));
      document.querySelectorAll('.step-tab').forEach(tab => {
        tab.className = 'step-tab w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition text-left font-medium text-slate-400 hover:text-white hover:bg-slate-900/80';
      });

      document.getElementById(\`step-\${stepNum}\`).classList.remove('hidden');
      const activeTab = document.getElementById(\`stepTab-\${stepNum}\`);
      if (activeTab) {
        activeTab.className = 'step-tab w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition text-left font-bold text-indigo-300 bg-indigo-950/80 border border-indigo-500/40 shadow-lg glow-indigo';
      }

      if (stepNum === 1) renderPreferencesStep();
      if (stepNum === 2) renderProfileCard();
      if (stepNum === 3) loadMatches();
      if (stepNum === 7) renderConnectionsHub();
    }

    window.onload = initApp;
  </script>
</body>
</html>`);
});

// Start Server
const server = app.listen(config.port, () => {
  console.log(`
  🚀 CONVERGE OPEN INNOVATION PLATFORM RUNNING
  ==============================================
  📡 Web App & API: http://localhost:${config.port}
  📁 Seeding: Loaded attendees from seed-data/attendees.json
  🧠 Matching Engine: Active (Jaccard + Synergy Weighting)
  📸 QR Engine: Active (SVG/PNG Data URLs)
  ==============================================
  `);
});
