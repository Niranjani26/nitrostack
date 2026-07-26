import React from 'react';

export interface ProfileCreatedWidgetProps {
  user: {
    id: string;
    name: string;
    role: string;
    company: string;
    industry: string;
    looking_for: string[];
    offering: string[];
    qr_code_id: string;
    avatar?: string;
  };
  qrDataUrl: string;
  onProceedToMatches?: () => void;
}

export const ProfileCreatedWidget: React.FC<ProfileCreatedWidgetProps> = ({ user, qrDataUrl, onProceedToMatches }) => {
  return (
    <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-2xl backdrop-blur-xl text-white max-w-md mx-auto">
      <div className="text-center mb-4">
        <span className="inline-block p-3 rounded-full bg-emerald-500/20 text-emerald-400 mb-2 text-2xl">
          ✓
        </span>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-indigo-400 bg-clip-text text-transparent">
          Profile Created!
        </h2>
        <p className="text-slate-400 text-sm mt-1">Your event badge & matching index are live.</p>
      </div>

      <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/50 mb-4 flex flex-col items-center">
        {qrDataUrl ? (
          <img src={qrDataUrl} alt="Personal QR Badge" className="w-48 h-48 rounded-lg shadow-md border border-indigo-500/40 p-2 bg-slate-950" />
        ) : (
          <div className="w-48 h-48 bg-slate-950 rounded-lg flex items-center justify-center text-indigo-400 text-xs font-mono">
            {user.qr_code_id}
          </div>
        )}
        <p className="text-xs font-mono text-indigo-300 mt-2">Badge ID: {user.qr_code_id}</p>
      </div>

      <div className="space-y-3 text-sm">
        <div className="flex items-center space-x-3">
          <img src={user.avatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=user'} alt={user.name} className="w-12 h-12 rounded-full border border-indigo-500/50" />
          <div>
            <h3 className="font-semibold text-white text-base">{user.name}</h3>
            <p className="text-slate-400 text-xs">{user.role} • {user.company}</p>
          </div>
        </div>

        <div>
          <label className="text-xs text-indigo-400 font-semibold block mb-1">LOOKING FOR:</label>
          <div className="flex flex-wrap gap-1">
            {user.looking_for.map((tag, idx) => (
              <span key={idx} className="bg-indigo-950/80 text-indigo-300 text-xs px-2 py-0.5 rounded-full border border-indigo-700/50">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs text-emerald-400 font-semibold block mb-1">OFFERING:</label>
          <div className="flex flex-wrap gap-1">
            {user.offering.map((tag, idx) => (
              <span key={idx} className="bg-emerald-950/80 text-emerald-300 text-xs px-2 py-0.5 rounded-full border border-emerald-700/50">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={onProceedToMatches}
        className="w-full mt-6 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium py-3 rounded-xl transition duration-200 shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2"
      >
        <span>View My Ranked Matches</span>
        <span>→</span>
      </button>
    </div>
  );
};

export default ProfileCreatedWidget;
