import React from "react";
import { Star, MessageCircleHeart, ThumbsUp } from "lucide-react";
import { motion } from "framer-motion";

interface ReviewsProps {
  rating: number;
  ratingCount: number;
  feedbacks?: any[];
}

export const ReviewsSection = ({ rating, ratingCount, feedbacks = [] }: ReviewsProps) => {

  return (
    <div className="space-y-8">
      
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Customer Reviews</h2>
        <p className="text-slate-500 mt-1 font-medium">See what devotees are saying about your consultations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Overall Rating Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-orange-500 rounded-2xl p-6 text-white shadow-lg shadow-orange-500/20 md:col-span-1 flex flex-col justify-center items-center text-center"
        >
          <p className="text-orange-100 font-medium mb-2">Overall Rating</p>
          <div className="flex items-end justify-center gap-1">
            <h3 className="text-5xl font-black">{rating.toFixed(1)}</h3>
            <span className="text-xl text-orange-200 mb-1">/ 5</span>
          </div>
          <div className="flex gap-1 mt-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star 
                key={star} 
                className={`w-6 h-6 ${star <= Math.round(rating) ? 'fill-white text-white' : 'fill-orange-400 text-orange-400 opacity-50'}`} 
              />
            ))}
          </div>
          <p className="text-sm font-medium text-orange-100 mt-4 bg-orange-600/50 px-4 py-1.5 rounded-full">
            Based on {ratingCount} reviews
          </p>
        </motion.div>

        {/* Top Compliments */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:col-span-2"
        >
          <h3 className="text-lg font-bold text-slate-900 mb-6">Top Compliments</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
              <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><ThumbsUp size={20} /></div>
              <div>
                <p className="font-bold text-slate-900">Highly Accurate</p>
                <p className="text-xs text-slate-500 mt-0.5">32 reviews</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
              <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><MessageCircleHeart size={20} /></div>
              <div>
                <p className="font-bold text-slate-900">Polite & Patient</p>
                <p className="text-xs text-slate-500 mt-0.5">28 reviews</p>
              </div>
            </div>
          </div>
        </motion.div>

      </div>

      {/* Recent Reviews List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h3 className="text-lg font-bold text-slate-900 mb-6">Recent Feedback</h3>
        <div className="space-y-6">
          {feedbacks.length === 0 ? (
            <p className="text-sm font-medium text-slate-500 text-center py-6">No Devotee Feedback Yet</p>
          ) : (
            feedbacks.map((review, i) => (
              <motion.div 
                key={review._id || i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="pb-6 border-b border-slate-100 last:border-0 last:pb-0"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-600">
                      {(review.customerName || "A").charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{review.customerName || "Anonymous Devotee"}</p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">
                        {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-0.5 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star 
                        key={star} 
                        className={`w-3.5 h-3.5 ${star <= (review.rating || 5) ? 'fill-orange-400 text-orange-400' : 'text-slate-300'}`} 
                      />
                    ))}
                  </div>
                </div>
                <p className="text-slate-600 mt-3 text-sm leading-relaxed">{review.comments || review.comment}</p>
              </motion.div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
