
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Courses from './components/Courses';
import WhyChoose from './components/WhyChoose';
import ProjectsShowcase from './components/ProjectsShowcase';
import Testimonials from './components/Testimonials';
import Contact from './components/Contact';
import Footer from './components/Footer';
import AIMentor from './components/AIMentor';
import MyLearning from './components/MyLearning';
import AuthModal from './components/AuthModal';
import Toast from './components/Toast';
import { User } from './types';
import { db } from './services/db';

const App: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return localStorage.getItem('theme') as 'dark' | 'light' || 'dark';
  });
  const [showDashboard, setShowDashboard] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('mindsteps_current_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [enrolledCourses, setEnrolledCourses] = useState<string[]>([]);
  const [toasts, setToasts] = useState<{id: string, message: string, type: 'success' | 'error'}[]>([]);

  const addToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 5000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.className = theme;
    // Sync enrollments from "Backend" on mount
    db.getEnrollments().then(setEnrolledCourses);
  }, [theme]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = () => {
    localStorage.removeItem('mindsteps_current_user');
    setUser(null);
    addToast('تم تسجيل الخروج من نظام MindSteps بنجاح');
  };

  const handleEnrollmentChange = useCallback(async (courseId: string) => {
    if (!user) {
      addToast('يرجى تسجيل الدخول أولاً للاشتراك في المسارات', 'error');
      setShowAuth(true);
      return;
    }

    try {
      if (enrolledCourses.includes(courseId)) {
        const updated = await db.unenroll(courseId);
        setEnrolledCourses(updated);
        addToast('تم إلغاء الاشتراك في المسار بنجاح');
      } else {
        const updated = await db.enroll(courseId);
        setEnrolledCourses(updated);
        addToast('مبروك! تم تفعيل اشتراكك في المسار التعليمي');
      }
    } catch (err) {
      addToast('فشل في تحديث بيانات الاشتراك. يرجى المحاولة لاحقاً', 'error');
    }
  }, [enrolledCourses, user]);

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  const sectionClass = "py-24 scroll-mt-28 transition-all duration-500";

  return (
    <div className={`${theme === 'dark' ? 'dark' : ''} min-h-screen transition-colors duration-500`}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-x-hidden relative selection:bg-blue-500 selection:text-white">
        
        <Navbar 
          isScrolled={isScrolled} 
          theme={theme} 
          onToggleTheme={toggleTheme} 
          onShowDashboard={() => setShowDashboard(true)}
          onShowAuth={() => setShowAuth(true)}
          user={user}
          onLogout={handleLogout}
        />

        <main>
          <motion.section id="hero" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
            <Hero onStartLearning={() => user ? setShowDashboard(true) : setShowAuth(true)} />
          </motion.section>

          <motion.section id="about" className={`${sectionClass} bg-white dark:bg-slate-900/20`} {...fadeInUp}>
            <About />
          </motion.section>

          <motion.section id="courses" className={sectionClass} {...fadeInUp}>
            <Courses 
              enrolled={enrolledCourses} 
              onEnroll={handleEnrollmentChange} 
            />
          </motion.section>

          <motion.section id="why-us" className={`${sectionClass} bg-white dark:bg-slate-900/20`} {...fadeInUp}>
            <WhyChoose />
          </motion.section>

          <motion.section id="projects" className={sectionClass} {...fadeInUp}>
            <ProjectsShowcase />
          </motion.section>

          <motion.section id="testimonials" className={`${sectionClass} bg-white dark:bg-slate-900/20`} {...fadeInUp}>
            <Testimonials />
          </motion.section>

          <motion.section id="contact" className={sectionClass} {...fadeInUp}>
            <Contact addToast={addToast} />
          </motion.section>
        </main>

        <Footer />

        <AIMentor theme={theme} />

        <AnimatePresence>
          {showDashboard && (
            <MyLearning 
              theme={theme} 
              onClose={() => setShowDashboard(false)} 
              enrolled={enrolledCourses}
              onRemove={handleEnrollmentChange}
            />
          )}
        </AnimatePresence>

        <AuthModal 
          isOpen={showAuth} 
          theme={theme}
          onClose={() => setShowAuth(false)} 
          onSuccess={(u) => {
            setUser(u);
            addToast(`مرحباً بك مجدداً يا ${u.name.split(' ')[0]}!`);
          }} 
        />

        {/* Toast Container */}
        <div className="fixed top-24 left-6 z-[120] flex flex-col gap-4 pointer-events-none">
          <AnimatePresence>
            {toasts.map(toast => (
              <Toast 
                key={toast.id} 
                id={toast.id} 
                message={toast.message} 
                type={toast.type} 
                onClose={removeToast} 
              />
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default App;
