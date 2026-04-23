import React from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { 
  Users, 
  MessageCircle, 
  CheckCircle2, 
  Clock,
  Heart,
  Sprout,
  GraduationCap,
  Briefcase,
  ArrowRight,
  Sparkles,
  FileText,
  Image as ImageIcon,
  Mic,
  Languages
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Link } from 'react-router-dom';

const stats = [
  { label: 'Active Users', value: '10K+', icon: Users, color: 'text-stat-users', bg: 'bg-emerald-50' },
  { label: 'AI Consultations', value: '50K+', icon: MessageCircle, color: 'text-stat-consults', bg: 'bg-blue-50' },
  { label: 'Success Rate', value: '95%', icon: CheckCircle2, color: 'text-stat-success', bg: 'bg-purple-50' },
  { label: 'Available', value: '24/7', icon: Clock, color: 'text-stat-available', bg: 'bg-amber-50' },
];

const assistants = [
  { 
    id: 'health', 
    name: 'Health Assistant', 
    desc: 'Get AI-powered health insights, symptom analysis, and medical guidance', 
    icon: Heart, 
    color: 'bg-sector-health',
    lightColor: 'bg-rose-50',
    path: '/chat/health'
  },
  { 
    id: 'agri', 
    name: 'Agriculture Assistant', 
    desc: 'Crop recommendations, disease detection, and farming best practices', 
    icon: Sprout, 
    color: 'bg-sector-agri',
    lightColor: 'bg-emerald-50',
    path: '/chat/agri'
  },
  { 
    id: 'edu', 
    name: 'Education Assistant', 
    desc: 'Interactive learning, document analysis, and AI-powered tutoring', 
    icon: GraduationCap, 
    color: 'bg-sector-edu',
    lightColor: 'bg-blue-50',
    path: '/chat/edu'
  },
  { 
    id: 'job', 
    name: 'Job Assistant', 
    desc: 'Job recommendations, skill development, and government schemes', 
    icon: Briefcase, 
    color: 'bg-sector-jobs',
    lightColor: 'bg-violet-50',
    path: '/chat/job'
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1
  }
};

export default function Dashboard() {
  return (
    <div className="max-w-[1600px] mx-auto p-4 lg:p-8 space-y-12 pb-12">
      {/* Hero Section */}
      <section className="text-center space-y-4 max-w-3xl mx-auto py-8">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 text-sm font-medium"
        >
          <Sparkles className="w-4 h-4" />
          <span>AI-Powered Rural Development</span>
        </motion.div>
        
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight"
        >
          Welcome to Rural AI Assistant
        </motion.h1>
        
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-lg text-slate-600 leading-relaxed"
        >
          Empowering rural communities with intelligent solutions for health, agriculture, and employment.
        </motion.p>
      </section>

      {/* Stats Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {stats.map((stat) => (
          <motion.div 
            key={stat.label}
            variants={itemVariants}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow"
          >
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", stat.bg)}>
              <stat.icon className={cn("w-6 h-6", stat.color)} />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-xs font-medium text-slate-500">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Assistant Selection Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 lg:grid-cols-2 gap-8"
      >
        {assistants.map((assistant) => (
          <motion.div 
            key={assistant.id}
            variants={itemVariants}
            whileHover={{ y: -5 }}
            className="group bg-white rounded-3xl p-8 border border-white shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-slate-300/50 transition-all duration-300 relative overflow-hidden flex flex-col items-start gap-6"
          >
            <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg transform group-hover:scale-110 transition-transform duration-300", assistant.color)}>
              <assistant.icon className="w-8 h-8" />
            </div>
            
            <div className="space-y-3">
              <h2 className="text-2xl font-bold text-slate-900">{assistant.name}</h2>
              <p className="text-slate-500 leading-relaxed max-w-sm">
                {assistant.desc}
              </p>
            </div>

            <Link 
              to={assistant.path}
              className="mt-4 flex items-center gap-2 text-emerald-600 font-bold hover:gap-4 transition-all"
            >
              <span>Start Chat</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Features Banner */}
      <motion.div 
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="bg-gradient-to-r from-emerald-500 via-emerald-600 to-blue-500 rounded-[2.5rem] p-8 lg:p-12 text-white relative overflow-hidden"
      >
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="flex items-start gap-6">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shrink-0">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-bold">🌟 New Features Available!</h2>
              <p className="text-white/80 max-w-3xl leading-relaxed text-lg">
                Now you can upload documents and images for instant AI analysis. Use voice input for hands-free interaction, perfect for field work and on-the-go assistance.
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 w-full lg:w-auto">
            <FeatureBadge icon={FileText} label="PDF Analysis" />
            <FeatureBadge icon={ImageIcon} label="Image Recognition" />
            <FeatureBadge icon={Mic} label="Voice Input" />
            <FeatureBadge icon={Languages} label="Multi-language" />
          </div>
        </div>
        
        {/* Background Decor */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
      </motion.div>
    </div>
  );
}

// eslint-disable-next-line no-unused-vars
function FeatureBadge({ icon: Icon, label }) {
  return (
    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-xl text-sm font-medium hover:bg-white/20 transition-colors">
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </div>
  );
}
