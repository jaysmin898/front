import React from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import { BrainCircuit, LineChart, Target } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.2 } 
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { type: 'spring', stiffness: 100, damping: 10 } 
  }
};

const Library = () => {
  return (
    <DashboardLayout role="user">
      <div className="flex-1 p-8">
        {/* Hero Section */}
        <section className="mb-12">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            >
              <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tighter leading-tight">
                Knowledge <span className="text-gradient">Library</span>
              </h1>
              <p className="text-lg text-gray-400 mb-8 leading-relaxed max-w-2xl">
                Access our comprehensive library of fitness guides, workout routines, nutrition tips, and expert advice to transform your fitness journey.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Why FitPeak?</h2>
              <p className="text-gray-400 max-w-xl">Our platform combines cutting-edge AI with expert trainer insights to give you the ultimate edge.</p>
            </div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8"
            >
              <Card>
                <div className="p-3 bg-cyan-500/10 w-fit rounded-xl mb-6">
                  <BrainCircuit className="w-8 h-8 text-cyan-400" />
                </div>
                <h3 className="text-2xl font-bold mb-3">AI Adaptive Plans</h3>
                <p className="text-gray-400">Our dynamic algorithms adjust your workouts and diet based on your real-time progress and feedback.</p>
              </Card>

              <Card>
                <div className="p-3 bg-purple-500/10 w-fit rounded-xl mb-6">
                  <Target className="w-8 h-8 text-purple-400" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Goal Precision</h3>
                <p className="text-gray-400">Whether losing weight or building muscle, hit your macros perfectly with granular daily tracking.</p>
              </Card>

              <Card>
                <div className="p-3 bg-fuchsia-500/10 w-fit rounded-xl mb-6">
                  <LineChart className="w-8 h-8 text-fuchsia-400" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Advanced Analytics</h3>
                <p className="text-gray-400">Visualize your transformation with beautiful, intricate charts showing every micro-improvement.</p>
              </Card>
            </motion.div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default Library;