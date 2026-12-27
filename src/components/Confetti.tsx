import { motion } from 'framer-motion';

interface ConfettiProps {
  active: boolean;
  count?: number;
}

const COLORS = ['#6366F1', '#4F46E5', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#00D9F5'];

export function Confetti({ active, count = 50 }: ConfettiProps) {
  if (!active) return null;
  const pieces = Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.4,
    duration: 2 + Math.random() * 2,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    rotate: Math.random() * 360,
    size: 6 + Math.random() * 6,
  }));

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {pieces.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-sm"
          style={{ left: `${p.left}%`, backgroundColor: p.color, width: p.size, height: p.size * 1.5 }}
          initial={{ top: -30, rotate: 0, opacity: 1 }}
          animate={{ top: '110%', rotate: p.rotate + 720, opacity: [1, 1, 1, 0] }}
          transition={{ duration: p.duration, delay: p.delay, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
}
