import { motion } from "framer-motion";
import { ArrowLeft, Shield, Fingerprint, Eye, Database, Cpu, Bell, Palette, LogOut, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const settingsItems = [
  { icon: Shield, label: "Privacy & Security", desc: "All data processed locally", color: "text-success" },
  { icon: Eye, label: "Search Permissions", desc: "Choose what to index", color: "text-primary" },
  { icon: Database, label: "Local Index", desc: "2.4 GB indexed • 12,847 items", color: "text-warning" },
  { icon: Cpu, label: "AI Engine", desc: "AI-powered search enabled", color: "text-accent" },
  { icon: Bell, label: "Notifications", desc: "Smart suggestions enabled", color: "text-destructive" },
  { icon: Palette, label: "Appearance", desc: "Dark mode • Minimal UI", color: "text-muted-foreground" },
];

const SettingsPage = () => {
  const navigate = useNavigate();
  const { signOut, user, isGuest } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-background">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-5 pt-12 pb-6 flex items-center gap-4"
      >
        <button
          onClick={() => navigate("/")}
          className="p-2 rounded-xl bg-secondary hover:bg-border transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-foreground">Settings</h1>
          <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">Permissions & Config</p>
        </div>
      </motion.header>

      <div className="px-5 space-y-2">
        {/* Guest banner */}
        {isGuest && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl bg-warning/10 border border-warning/20 mb-4"
          >
            <p className="text-sm text-warning font-medium">You're using Guest Mode</p>
            <p className="text-xs text-muted-foreground mt-1">Create an account to save your search history and preferences.</p>
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/auth')}
              className="mt-3 flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium"
            >
              <UserPlus className="w-4 h-4" />
              Create Account
            </motion.button>
          </motion.div>
        )}

        {settingsItems.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-4 p-4 rounded-xl bg-card hover:bg-secondary transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
              <item.icon className={`w-5 h-5 ${item.color}`} />
            </div>
            <div className="flex-1">
              <span className="font-medium text-foreground text-sm">{item.label}</span>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </div>
          </motion.div>
        ))}

        {/* Sign Out / Sign In */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          onClick={handleSignOut}
          className={`w-full flex items-center gap-4 p-4 rounded-xl mt-4 transition-colors ${
            isGuest ? 'bg-primary/10 hover:bg-primary/20' : 'bg-destructive/10 hover:bg-destructive/20'
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            isGuest ? 'bg-primary/20' : 'bg-destructive/20'
          }`}>
            {isGuest ? (
              <UserPlus className="w-5 h-5 text-primary" />
            ) : (
              <LogOut className="w-5 h-5 text-destructive" />
            )}
          </div>
          <div className="flex-1 text-left">
            <span className={`font-medium text-sm ${isGuest ? 'text-primary' : 'text-destructive'}`}>
              {isGuest ? 'Sign In / Sign Up' : 'Sign Out'}
            </span>
            <p className="text-xs text-muted-foreground">
              {isGuest ? 'Create an account to save data' : user?.email}
            </p>
          </div>
        </motion.button>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="px-5 py-8 flex flex-col items-center gap-2"
      >
        <Fingerprint className="w-6 h-6 text-primary/30" />
        <span className="text-[10px] text-muted-foreground font-mono">Universal Touch Engine v1.0</span>
      </motion.div>
    </div>
  );
};

export default SettingsPage;
