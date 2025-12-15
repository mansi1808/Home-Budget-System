import React from 'react';
import { motion } from 'framer-motion';

interface KeyMetricCardProps {
  title: string;
  value: string;
  trend?: number; // positive for up, negative for down
  icon?: React.ReactNode;
}

const KeyMetricCard: React.FC<KeyMetricCardProps> = ({ title, value, trend, icon }) => {
  const isUp = (trend ?? 0) >= 0;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
      className="glass rounded-2xl p-5 hover:translate-y-[-2px] transition-transform">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-300 font-medium">{title}</p>
          <p className="text-2xl font-extrabold text-white mt-1 tabular-nums tracking-tight max-w-[180px] sm:max-w-[220px] overflow-hidden text-ellipsis whitespace-nowrap">{value}</p>
          {trend !== undefined && (
            <p className={`text-xs mt-2 ${isUp ? 'text-emerald-300' : 'text-rose-300'}`}>
              {isUp ? '↑' : '↓'} {Math.abs(trend)}%
            </p>
          )}
        </div>
        {icon && <div className="p-3 rounded-xl bg-white/10 border border-white/10 text-white">{icon}</div>}
      </div>
    </motion.div>
  );
};

export default KeyMetricCard;



