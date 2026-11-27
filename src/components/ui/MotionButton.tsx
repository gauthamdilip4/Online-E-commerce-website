import { motion, type HTMLMotionProps } from 'motion/react';
import { ReactNode } from 'react';

interface MotionButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'accent' | 'subtle';
  children: ReactNode;
}

export function MotionButton({
  variant = 'primary',
  className = '',
  children,
  disabled,
  ...props
}: MotionButtonProps) {
  const variantStyles =
    variant === 'primary'
      ? 'text-white bg-gradient-to-r from-[#3730A3] via-[#4F46E5] to-[#6D28D9] shadow-[0_8px_20px_-6px_rgba(79,70,229,0.55)] hover:shadow-[0_12px_28px_-4px_rgba(79,70,229,0.68)] hover:brightness-105'
      : variant === 'accent'
        ? 'text-white bg-gradient-to-r from-[#EA580C] to-[#F59E0B] shadow-[0_8px_20px_-6px_rgba(234,88,12,0.5)] hover:shadow-[0_12px_26px_-4px_rgba(249,115,22,0.65)] hover:brightness-105'
        : 'text-[#141229] bg-[#EEECF9] hover:bg-[#E2DFF7] border border-indigo-200/70';

  return (
    <motion.button
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 ${variantStyles} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
