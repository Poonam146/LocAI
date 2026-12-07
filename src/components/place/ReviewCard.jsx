import React, { useState } from 'react';
import { Star, ThumbsUp } from 'lucide-react';
import Avatar from '../ui/Avatar';

export const ReviewCard = ({ review, onToast }) => {
  const [helpfulCount, setHelpfulCount] = useState(review.helpfulCount || 0);
  const [hasLiked, setHasLiked] = useState(false);

  const handleHelpful = () => {
    if (hasLiked) {
      setHelpfulCount(helpfulCount - 1);
      setHasLiked(false);
    } else {
      setHelpfulCount(helpfulCount + 1);
      setHasLiked(true);
      onToast?.('Marked as helpful!');
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2.5 shadow-xs text-slate-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar src={review.avatar} name={review.name} size="sm" />
          <div>
            <h4 className="text-xs font-bold text-slate-100">{review.name}</h4>
            <span className="text-[10px] text-slate-400">{review.date}</span>
          </div>
        </div>

        <div className="flex items-center gap-0.5 bg-amber-950/60 px-2 py-0.5 rounded-md text-xs font-bold text-amber-300 border border-amber-800/60">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{review.rating}</span>
        </div>
      </div>

      <p className="text-xs text-slate-300 leading-relaxed font-normal">
        "{review.text}"
      </p>

      <div className="pt-1 flex items-center justify-end">
        <button
          onClick={handleHelpful}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
            hasLiked
              ? 'bg-indigo-500/20 text-indigo-300 font-semibold border border-indigo-500/30'
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
          }`}
        >
          <ThumbsUp className={`w-3.5 h-3.5 ${hasLiked ? 'text-indigo-400 fill-indigo-400/20' : ''}`} />
          <span>Helpful ({helpfulCount})</span>
        </button>
      </div>
    </div>
  );
};

export default ReviewCard;
