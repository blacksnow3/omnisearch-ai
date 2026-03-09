import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Zap, Shield, Smartphone, ArrowRight, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const steps = [
  {
    icon: Search,
    title: 'Universal Search',
    description: 'Search across all your apps, files, contacts, and messages from one place. Just type and find anything instantly.',
    color: 'text-primary',
    bgColor: 'bg-primary/10',
  },
  {
    icon: Zap,
    title: 'Quick Actions',
    description: 'Use natural commands like "call John" or "open camera". Touch Engine understands what you need and acts on it.',
    color: 'text-warning',
    bgColor: 'bg-warning/10',
  },
  {
    icon: Shield,
    title: 'Privacy First',
    description: 'All search and indexing happens locally on your device. Your personal data never leaves your phone.',
    color: 'text-success',
    bgColor: 'bg-success/10',
  },
  {
    icon: Smartphone,
    title: 'Device Permissions',
    description: 'To search your apps, files, and contacts, Touch Engine needs access to your device. Grant permissions to unlock the full experience.',
    color: 'text-accent',
    bgColor: 'bg-accent/10',
  },
];

const OnboardingPage = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      localStorage.setItem('onboarding_completed', 'true');
      navigate('/');
    }
  };

  const handleSkip = () => {
    localStorage.setItem('onboarding_completed', 'true');
    navigate('/');
  };

  const step = steps[currentStep];
  const Icon = step.icon;

  return (
    <div className="min-h-screen bg-background flex flex-col px-5 py-12">
      {/* Skip */}
      <div className="flex justify-end">
        <button onClick={handleSkip} className="text-sm text-muted-foreground font-medium">
          Skip
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex flex-col items-center text-center space-y-6 max-w-xs"
          >
            <div className={`w-24 h-24 rounded-3xl ${step.bgColor} flex items-center justify-center`}>
              <Icon className={`w-12 h-12 ${step.color}`} />
            </div>
            <h2 className="text-2xl font-bold text-foreground">{step.title}</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Progress & Button */}
      <div className="space-y-6">
        <div className="flex justify-center gap-2">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${i === currentStep ? 'w-8 bg-primary' : i < currentStep ? 'w-4 bg-primary/50' : 'w-4 bg-secondary'}`}
            />
          ))}
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleNext}
          className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-medium text-sm flex items-center justify-center gap-2"
        >
          {currentStep < steps.length - 1 ? (
            <>Continue <ArrowRight className="w-4 h-4" /></>
          ) : (
            <>Get Started <Check className="w-4 h-4" /></>
          )}
        </motion.button>
      </div>
    </div>
  );
};

export default OnboardingPage;
