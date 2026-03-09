import { motion } from "framer-motion";
import { Terminal } from "lucide-react";

interface CommandToastProps {
  message: string;
}

const CommandToast = ({ message }: CommandToastProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10 }}
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 glass-strong rounded-2xl px-5 py-3 flex items-center gap-3 glow-accent"
    >
      <Terminal className="w-4 h-4 text-accent" />
      <span className="text-sm font-medium text-foreground">{message}</span>
    </motion.div>
  );
};

export default CommandToast;
