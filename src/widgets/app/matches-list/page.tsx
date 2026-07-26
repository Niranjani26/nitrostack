import React from 'react';

export interface MatchCard {
  user: {
    id: string;
    name: string;
    role: string;
    company: string;
    industry: string;
    bio: string;
    looking_for: string[];
    offering: string[];
    qr_code_id: string;
    avatar?: string;
  };
  score: number;
  primaryReason: string;
  reasons: string[];
  matchedTags: {
    theyOfferWhatYouNeed: string[];
    youOfferWhatTheyNeed: string[];
  };
}

export interface MatchesListWidgetProps {
  currentUser: any;
  matches: MatchCard[];
  onConnectClick: (candidate: any) => void;
}

export const MatchesListWidget: React.FC<MatchesListWidgetProps> = ({ currentUser, matches, onConnectClick }) => {
  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 p-4 rounded-xl">
        <div>
          <h2 className="text-xl font-bold text-white">Recommended Connections</h2>
          <p className="text-xs text-slate-400">Comparing your needs & offers against {matches.length} attendees</p>
        </div>
        <div className="px-3 py-1 bg-indigo-500/20 border border-indigo-500/40 rounded-full text-indigo-300 text-xs font-mono">
          Matching Engine Active
        </div>
      </div>

      {matches.map((match, index) => (
        <div
          key={match.user.id}
          className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition duration-200 rounded-2xl p-5 shadow-lg relative overflow-hidden"
        >
          {/* Top Score Badge */}
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <img
                src={match.user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                alt={match.user.name}
                className="w-14 h-14 rounded-full object-cover border-2 border-indigo-500/40"
              />
              <div>
                <h3 className="font-bold text-white text-lg">{match.user.name}</h3>
                <p className="text-indigo-400 text-xs font-medium">{match.user.role} @ {match.user.company}</p>
                <p className="text-slate-400 text-xs mt-0.5">{match.user.industry}</p>
              </div>
            </div>

            <div className="flex flex-col items-end">
              <div className="bg-gradient-to-r from-emerald-500 to-indigo-600 px-3 py-1 rounded-full text-white text-sm font-bold shadow-md shadow-emerald-500/20">
                {match.score}% Match
              </div>
              <span className="text-[10px] text-slate-400 mt-1 uppercase font-mono tracking-wider">
                Rank #{index + 1}
              </span>
            </div>
          </div>

          {/* Plain English Match Reason */}
          <div className="mt-4 bg-indigo-950/40 border border-indigo-500/20 rounded-xl p-3">
            <p className="text-xs text-indigo-200 leading-relaxed font-medium">
              💡 <span className="font-semibold text-white">Why meet:</span> {match.primaryReason}
            </p>
          </div>

          {/* Bio Snippet */}
          <p className="text-xs text-slate-300 mt-3 line-clamp-2 leading-relaxed">
            "{match.user.bio}"
          </p>

          {/* Tag Badges */}
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            {match.user.offering.length > 0 && (
              <div>
                <span className="text-[10px] text-emerald-400 font-semibold block mb-1">OFFERS:</span>
                <div className="flex flex-wrap gap-1">
                  {match.user.offering.slice(0, 3).map((tag, tIdx) => (
                    <span key={tIdx} className="bg-emerald-950/60 text-emerald-300 text-[11px] px-2 py-0.5 rounded border border-emerald-800/40">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {match.user.looking_for.length > 0 && (
              <div>
                <span className="text-[10px] text-indigo-400 font-semibold block mb-1">NEEDS:</span>
                <div className="flex flex-wrap gap-1">
                  {match.user.looking_for.slice(0, 3).map((tag, tIdx) => (
                    <span key={tIdx} className="bg-indigo-950/60 text-indigo-300 text-[11px] px-2 py-0.5 rounded border border-indigo-800/40">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Connect Action Button */}
          <div className="mt-4 pt-3 border-t border-slate-800 flex justify-end">
            <button
              onClick={() => onConnectClick(match.user)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition duration-150 flex items-center space-x-1.5 shadow-md shadow-indigo-600/30"
            >
              <span>📷 Connect via QR Badge</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MatchesListWidget;
