import React from 'react';
import { Link } from 'react-router-dom';
import { Linkedin, Twitter, Github, ChevronRight } from 'lucide-react';
import { BrandLogo } from './ui';

const PublicFooter = () => {
  const footerSections = [
    {
      title: "Protocol",
      links: [
        { name: "Core Features", path: "/features" },
        { name: "Visual Portal", path: "/vision-gate" },
        { name: "Use Cases", path: "/use-cases" },
        { name: "Pricing Tiers", path: "/pricing" }
      ]
    },
    {
      title: "Archive",
      links: [
        { name: "Neural Blog", path: "/blog" },
        { name: "Case Studies", path: "/case-studies" },
        { name: "Press Desk", path: "/press" },
        { name: "Help Center", path: "/help" }
      ]
    },
    {
      title: "Foundation",
      links: [
        { name: "Our Mission", path: "/about" },
        { name: "Careers", path: "/careers" },
        { name: "Contact Desk", path: "/contact" },
        { name: "Legal Spec", path: "/legal" }
      ]
    }
  ];

  return (
    <footer className="bg-slate-950 border-t border-white/5 py-40 px-8 relative z-10 overflow-hidden">
      {/* Background Volumetric Glows */}
      <div className="absolute -bottom-64 -left-64 size-[1000px] bg-primary/10 rounded-full blur-[200px] pointer-events-none opacity-50" />
      <div className="absolute -top-64 -right-64 size-[1000px] bg-indigo-500/10 rounded-full blur-[200px] pointer-events-none opacity-50" />

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-24 relative z-10">
        <div className="lg:col-span-5 space-y-16">
          <BrandLogo size="lg" />
          <p className="text-slate-400 text-3xl leading-tight font-black tracking-tighter max-w-md uppercase">
            Autonomous Voice Intelligence for Modern Enterprise.
          </p>
          <div className="flex gap-5">
            {[
              { Icon: Linkedin, url: '#' },
              { Icon: Twitter, url: '#' },
              { Icon: Github, url: '#' }
            ].map((social, i) => (
              <a
                key={i}
                href={social.url}
                className="size-16 rounded-[2rem] bg-white/[0.04] border border-white/10 flex items-center justify-center text-slate-500 hover:text-white hover:border-primary transition-all duration-700 hover:shadow-[0_0_40px_rgba(99,102,241,0.3)] hover:scale-105 active:scale-95"
              >
                <social.Icon size={22} />
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-16">
          {footerSections.map((section) => (
            <div key={section.title} className="space-y-10">
              <h4 className="font-black text-white uppercase text-[11px] tracking-[0.4em] opacity-40">{section.title}</h4>
              <div className="flex flex-col gap-6 text-[11px] text-slate-500 font-black uppercase tracking-[0.25em]">
                {section.links.map((link) => (
                  <Link
                    key={link.name}
                    to={link.path}
                    className="hover:text-primary transition-all flex items-center gap-3 group w-fit"
                  >
                    <ChevronRight size={10} className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-500" />
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-48 pt-16 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-[9px] text-slate-700 font-black uppercase tracking-[0.5em] gap-12">
        <p>© 2024 VOXFLOW AI • INTELLIGENT VOICE ASSISTANTS.</p>
        <div className="flex items-center gap-12">
          <a href="#" className="hover:text-slate-400 transition-colors">Privacy</a>
          <a href="#" className="hover:text-slate-400 transition-colors">Terms</a>
          <a href="#" className="hover:text-slate-400 transition-colors">SLA</a>
          <a href="#" className="hover:text-slate-400 transition-colors">Audit</a>
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;