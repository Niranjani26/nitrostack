import React, { useState } from 'react';

export interface EmailDraftWidgetProps {
  sender: any;
  recipient: any;
  initialDraft: {
    subject: string;
    body: string;
    suggestedActionItems: string[];
  };
  onToneChange?: (tone: 'professional' | 'casual' | 'investor_pitch') => void;
}

export const EmailDraftWidget: React.FC<EmailDraftWidgetProps> = ({ sender, recipient, initialDraft, onToneChange }) => {
  const [subject, setSubject] = useState(initialDraft.subject);
  const [body, setBody] = useState(initialDraft.body);
  const [copied, setCopied] = useState(false);
  const [activeTone, setActiveTone] = useState<'professional' | 'casual' | 'investor_pitch'>('professional');

  const handleCopy = () => {
    const fullText = `Subject: ${subject}\n\n${body}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleToneSelect = (tone: 'professional' | 'casual' | 'investor_pitch') => {
    setActiveTone(tone);
    if (onToneChange) onToneChange(tone);
  };

  return (
    <div className="bg-slate-900 border border-violet-500/30 rounded-2xl p-6 shadow-2xl backdrop-blur-xl text-white max-w-xl mx-auto">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <span>✨ AI Follow-Up Generator</span>
          </h2>
          <p className="text-xs text-slate-400">Personalized for {recipient?.name} based on meeting notes</p>
        </div>
        <div className="flex space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => handleToneSelect('professional')}
            className={`text-[11px] px-2.5 py-1 rounded-md transition ${activeTone === 'professional' ? 'bg-indigo-600 text-white font-medium' : 'text-slate-400 hover:text-white'}`}
          >
            Formal
          </button>
          <button
            onClick={() => handleToneSelect('casual')}
            className={`text-[11px] px-2.5 py-1 rounded-md transition ${activeTone === 'casual' ? 'bg-indigo-600 text-white font-medium' : 'text-slate-400 hover:text-white'}`}
          >
            Casual
          </button>
          <button
            onClick={() => handleToneSelect('investor_pitch')}
            className={`text-[11px] px-2.5 py-1 rounded-md transition ${activeTone === 'investor_pitch' ? 'bg-indigo-600 text-white font-medium' : 'text-slate-400 hover:text-white'}`}
          >
            Deal Pitch
          </button>
        </div>
      </div>

      {/* Editable Subject Field */}
      <div className="mb-3">
        <label className="text-xs font-semibold text-slate-400 block mb-1">EMAIL SUBJECT:</label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-medium"
        />
      </div>

      {/* Editable Email Body Field */}
      <div className="mb-4">
        <label className="text-xs font-semibold text-slate-400 block mb-1">EMAIL BODY:</label>
        <textarea
          rows={10}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full bg-slate-950 border border-slate-700/80 rounded-xl p-3 text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-indigo-500 font-sans"
        />
      </div>

      {/* Action Items Box */}
      {initialDraft.suggestedActionItems && initialDraft.suggestedActionItems.length > 0 && (
        <div className="mb-5 bg-violet-950/30 border border-violet-500/20 rounded-xl p-3">
          <h4 className="text-xs font-bold text-violet-300 mb-1.5">📌 Auto-Detected Next Steps:</h4>
          <ul className="space-y-1">
            {initialDraft.suggestedActionItems.map((item, idx) => (
              <li key={idx} className="text-[11px] text-slate-300 flex items-center space-x-2">
                <span className="text-emerald-400">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Button Actions */}
      <div className="flex space-x-3">
        <button
          onClick={handleCopy}
          className="flex-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-semibold py-3 rounded-xl transition duration-150 flex items-center justify-center space-x-2 shadow-lg shadow-violet-600/30"
        >
          <span>{copied ? '✓ Copied to Clipboard!' : '📋 Copy Email Draft'}</span>
        </button>

        <a
          href={`mailto:${recipient?.email || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-4 py-3 rounded-xl border border-slate-700 transition flex items-center justify-center space-x-1"
        >
          <span>✉️ Open Mail Client</span>
        </a>
      </div>
    </div>
  );
};

export default EmailDraftWidget;
