import React, { useState } from 'react';

export interface ConnectionSuccessWidgetProps {
  scannerUser: any;
  targetUser: any;
  connectionId: string;
  onSaveNote: (connectionId: string, note: string) => void;
  onGenerateFollowup: (connectionId: string, targetUser: any, note: string) => void;
}

export const ConnectionSuccessWidget: React.FC<ConnectionSuccessWidgetProps> = ({
  scannerUser,
  targetUser,
  connectionId,
  onSaveNote,
  onGenerateFollowup,
}) => {
  const [noteText, setNoteText] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  const handleSaveNote = () => {
    onSaveNote(connectionId, noteText);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 shadow-2xl backdrop-blur-xl text-white max-w-md mx-auto">
      <div className="text-center mb-4">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 mb-2 border border-emerald-500/40 animate-pulse">
          <span className="text-3xl">🤝</span>
        </div>
        <h2 className="text-2xl font-bold text-white">Connection Confirmed!</h2>
        <p className="text-xs text-slate-400 mt-1">Real-world QR badge meeting logged successfully</p>
      </div>

      {/* Connected Profiles Card */}
      <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/60 flex items-center justify-between mb-5">
        <div className="flex items-center space-x-3">
          <img
            src={targetUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
            alt={targetUser?.name}
            className="w-12 h-12 rounded-full border border-indigo-500/50"
          />
          <div>
            <h3 className="font-semibold text-white text-sm">{targetUser?.name}</h3>
            <p className="text-xs text-indigo-300">{targetUser?.role}</p>
            <p className="text-[11px] text-slate-400">{targetUser?.company}</p>
          </div>
        </div>
        <span className="text-xs bg-emerald-950 text-emerald-400 px-2 py-1 rounded font-mono border border-emerald-700/40">
          LOGGED
        </span>
      </div>

      {/* Note Taking Box */}
      <div className="space-y-2 mb-5">
        <label className="text-xs font-semibold text-slate-300 flex justify-between items-center">
          <span>📝 Quick Meeting Notes (Spoken / Typed):</span>
          {isSaved && <span className="text-emerald-400 text-[10px]">Saved!</span>}
        </label>
        <textarea
          rows={3}
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="e.g. Discussed $250k seed check, send 10-slide pitch deck by Tuesday morning..."
          className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
        />
        <button
          onClick={handleSaveNote}
          className="text-xs text-indigo-400 hover:text-indigo-300 font-medium underline"
        >
          Save Note to Connection Log
        </button>
      </div>

      {/* Primary Action Button: Draft Followup */}
      <button
        onClick={() => onGenerateFollowup(connectionId, targetUser, noteText)}
        className="w-full bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-medium py-3 rounded-xl transition duration-200 shadow-lg shadow-emerald-600/30 flex items-center justify-center space-x-2 text-sm"
      >
        <span>✨ Draft AI Follow-up Email</span>
        <span>→</span>
      </button>
    </div>
  );
};

export default ConnectionSuccessWidget;
