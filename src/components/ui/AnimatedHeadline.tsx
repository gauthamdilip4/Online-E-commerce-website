import { motion } from 'motion/react';

interface AnimatedHeadlineProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
}

export function AnimatedHeadline({
  text,
  className = '',
  style,
}: AnimatedHeadlineProps) {
  const words = text.split(' ');

  return (
    <h1 className={className} style={style}>
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.4,
            delay: 0.05 * index,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="inline-block mr-[0.26em] last:mr-0"
        >
          {word}
        </motion.span>
      ))}
    </h1>
  );
}
