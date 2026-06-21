import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "@/lib/api";
import PublicLayout from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Award, BookOpen, Sparkles, FileText, Play, ShieldCheck, Star } from "lucide-react";

const HERO_BG = "https://images.unsplash.com/photo-1531297484001-80022131f5a1?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzZ8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwbGVhcm5pbmclMjBsYXB0b3AlMjBkYXJrJTIwbW9kZXJufGVufDB8fHx8MTc4MjA1MTAwMXww&ixlib=rb-4.1.0&q=85";

const testimonials = [
  { name: "Priya Sharma", role: "Trader • Mumbai", img: "https://images.unsplash.com/photo-1506863530036-1efeddceb993?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzOTB8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMHBob3RvfGVufDB8fHx8MTc4MjA1MTAwMXww&ixlib=rb-4.1.0&q=85",
    text: "FutureOne's Trading Mastery completely changed how I look at the markets. Clear, structured, and actually profitable." },
  { name: "Arjun Mehta", role: "Marketer • Bengaluru", img: "https://images.pexels.com/photos/14585727/pexels-photo-14585727.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    text: "The Digital Marketing course is gold. From Meta Ads to SEO — every module is built to ship results, not just theory." },
  { name: "Sneha Iyer", role: "AI Engineer • Pune", img: "https://images.pexels.com/photos/24374988/pexels-photo-24374988.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    text: "I built two production AI apps after finishing the AI Full Stack course. The certificate landed me my first dev role." },
];

export default function Home() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    api.get("/courses").then((r) => setCourses(r.data)).catch(() => {});
  }, []);

  return (
    <PublicLayout>
      {/* Hero */}
      <section data-testid="hero-section" className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img src={HERO_BG} alt="" className="w-full h-full object-cover opacity-30 dark:opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background" />
          <div className="absolute inset-0 grid-pattern opacity-50" />
        </div>
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-28 md:py-40">
          <Badge variant="outline" className="mb-6 border-blue-500/30 text-blue-400 bg-blue-500/10" data-testid="hero-badge">
            <Sparkles className="h-3 w-3 mr-1.5" /> India's modern learning platform
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight leading-[1.05] max-w-4xl">
            Learn the skills <br />
            <span className="text-gradient">that build your future.</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mt-6 leading-relaxed">
            FutureOne is where ambitious learners master Trading, Digital Marketing and AI Full Stack Development — taught by practitioners, certified by results.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link to="/courses"><Button size="lg" data-testid="hero-cta-courses" className="glow-primary">
              Explore Courses <ArrowRight className="ml-2 h-4 w-4" />
            </Button></Link>
            <Link to="/register"><Button size="lg" variant="outline" data-testid="hero-cta-register">Start Free</Button></Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-3xl">
            {[
              { v: "3", l: "Flagship Courses" },
              { v: "50+", l: "Video Lessons" },
              { v: "₹999", l: "Per Course" },
              { v: "100%", l: "Certified" },
            ].map((s) => (
              <div key={s.l} className="glass rounded-xl p-4">
                <div className="font-display text-2xl md:text-3xl font-bold text-foreground">{s.v}</div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Intro */}
      <section data-testid="intro-section" className="max-w-7xl mx-auto px-6 lg:px-12 py-24">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-blue-400 mb-3">About FutureOne</div>
            <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight leading-tight">
              We don't teach. <br /> We engineer outcomes.
            </h2>
            <p className="text-muted-foreground mt-6 text-lg leading-relaxed">
              Each course at FutureOne is built like a product — outcome-driven curriculum, live practitioner lessons, downloadable resources, and a real certificate you can flex on LinkedIn.
            </p>
            <div className="grid grid-cols-2 gap-4 mt-8">
              {[
                { i: <BookOpen className="h-5 w-5 text-blue-400"/>, t: "Project-based" },
                { i: <Award className="h-5 w-5 text-blue-400"/>, t: "Verified certificates" },
                { i: <Play className="h-5 w-5 text-blue-400"/>, t: "HD video lessons" },
                { i: <ShieldCheck className="h-5 w-5 text-blue-400"/>, t: "Lifetime access" },
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card/40">
                  {f.i}<span className="text-sm font-medium">{f.t}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 bg-blue-500/10 blur-3xl rounded-full" />
            <Card className="relative p-8 glass">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center glow-primary">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="font-display font-bold text-lg">Why FutureOne?</div>
                  <div className="text-xs text-muted-foreground tracking-wider uppercase">Modern learning, real outcomes</div>
                </div>
              </div>
              <ul className="space-y-3 text-sm">
                {[
                  "Lessons unlock after 80% watch — real progress, not skipping.",
                  "Downloadable PDF notes for every lesson.",
                  "Auto-generated, verifiable PDF certificate on completion.",
                  "Lifetime access, no recurring fees.",
                ].map((t, i) => (
                  <li key={i} className="flex gap-2"><Star className="h-4 w-4 text-blue-400 flex-shrink-0 mt-0.5"/>{t}</li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section data-testid="featured-courses-section" className="max-w-7xl mx-auto px-6 lg:px-12 py-24">
        <div className="flex items-end justify-between mb-12 gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-blue-400 mb-3">Featured Courses</div>
            <h2 className="font-display text-3xl md:text-5xl font-bold">Pick a track. Build a future.</h2>
          </div>
          <Link to="/courses" className="hidden md:inline-flex text-sm text-muted-foreground hover:text-foreground items-center gap-1">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {courses.map((c) => (
            <Link to={`/courses/${c.slug}`} key={c.id} data-testid={`course-card-${c.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card hover:border-blue-500/50 transition-all duration-300 hover:-translate-y-1">
              <div className="aspect-[16/10] overflow-hidden">
                <img src={c.thumbnail} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
              </div>
              <div className="p-6">
                <Badge variant="outline" className="border-blue-500/30 text-blue-400 mb-3">{c.category}</Badge>
                <h3 className="font-display font-bold text-xl mb-2 group-hover:text-blue-400 transition-colors">{c.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{c.description}</p>
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Play className="h-3 w-3"/>{c.lesson_count} lessons</span>
                    <span className="flex items-center gap-1"><FileText className="h-3 w-3"/>PDF</span>
                  </div>
                  <div className="font-display font-bold text-lg">₹{c.price}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section data-testid="testimonials-section" className="max-w-7xl mx-auto px-6 lg:px-12 py-24">
        <div className="text-xs uppercase tracking-[0.25em] text-blue-400 mb-3">Student Stories</div>
        <h2 className="font-display text-3xl md:text-5xl font-bold mb-12">Real learners. Real outcomes.</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <Card key={i} className="p-6 glass">
              <div className="flex gap-1 mb-4">
                {[0,1,2,3,4].map((s) => <Star key={s} className="h-4 w-4 fill-blue-400 text-blue-400" />)}
              </div>
              <p className="text-foreground/90 leading-relaxed mb-6">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <img src={t.img} alt={t.name} className="h-12 w-12 rounded-full object-cover" />
                <div>
                  <div className="font-semibold">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section data-testid="contact-section" className="max-w-7xl mx-auto px-6 lg:px-12 py-24">
        <Card className="p-10 md:p-16 glass relative overflow-hidden">
          <div className="absolute -right-32 -top-32 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"/>
          <div className="relative grid md:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="font-display text-3xl md:text-5xl font-bold mb-4">Ready to build your future?</h2>
              <p className="text-muted-foreground text-lg">Talk to our learning advisors or jump straight in. No spam, just outcomes.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 md:justify-end">
              <Link to="/register"><Button size="lg" className="w-full sm:w-auto glow-primary" data-testid="contact-cta-register">Create account</Button></Link>
              <Link to="/contact"><Button size="lg" variant="outline" className="w-full sm:w-auto" data-testid="contact-cta-talk">Contact us</Button></Link>
            </div>
          </div>
        </Card>
      </section>
    </PublicLayout>
  );
}
