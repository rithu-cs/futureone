import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "@/lib/api";
import PublicLayout from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { ArrowRight, Award, BookOpen, Sparkles, FileText, Play, ShieldCheck, Star, Download, Infinity as InfinityIcon, IndianRupee, Target, MessageCircle, Mail, UserPlus, CreditCard, GraduationCap, CheckCircle2 } from "lucide-react";

const testimonials = [
  { name: "Priya Sharma", role: "Trader • Mumbai", img: "https://images.unsplash.com/photo-1506863530036-1efeddceb993?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzOTB8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMHBob3RvfGVufDB8fHx8MTc4MjA1MTAwMXww&ixlib=rb-4.1.0&q=85",
    text: "FutureOne's Trading Mastery is structured, practical and genuinely profitable. Best ₹999 I have ever spent." },
  { name: "Arjun Mehta", role: "Marketer • Bengaluru", img: "https://images.pexels.com/photos/14585727/pexels-photo-14585727.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    text: "The Digital Marketing course is gold. From Meta Ads to SEO, every module is built to ship real results." },
  { name: "Sneha Iyer", role: "AI Engineer • Pune", img: "https://images.pexels.com/photos/24374988/pexels-photo-24374988.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    text: "I built two production AI apps after finishing the AI Full Stack course. The certificate landed me my first dev role." },
];

const features = [
  { i: Target, t: "Practical Learning", d: "Project-based modules with real industry workflows." },
  { i: BookOpen, t: "Industry Relevant Skills", d: "Curriculum built with practitioners, updated regularly." },
  { i: Award, t: "Verified Certificates", d: "Public certificate verification via unique IDs." },
  { i: Download, t: "Downloadable Resources", d: "PDF notes you can keep and revisit forever." },
  { i: InfinityIcon, t: "Lifetime Access", d: "Buy once, learn forever. No subscription, no expiry." },
  { i: IndianRupee, t: "Affordable Pricing", d: "Premium learning starting at just ₹999 per course." },
];

const steps = [
  { i: UserPlus, t: "Create Account", d: "Sign up in 60 seconds." },
  { i: CreditCard, t: "Purchase Course", d: "Pay securely via Razorpay." },
  { i: Play, t: "Watch Lessons", d: "Learn at your own pace." },
  { i: CheckCircle2, t: "Complete Learning", d: "Finish every lesson at 80%+ watch." },
  { i: GraduationCap, t: "Download Certificate", d: "Auto-issued, verifiable PDF." },
];

const faqs = [
  { q: "How do I enroll?", a: "Create an account, pick the course you want, click Enroll Now and pay securely via Razorpay. Course access is granted instantly." },
  { q: "Will I receive a certificate?", a: "Yes — a verifiable PDF certificate is auto-issued the moment you complete all lessons. Includes your name, course, date, unique ID and founder signature." },
  { q: "Do you provide placement assistance?", a: "Yes. Every learner gets resume building, LinkedIn optimization, mock interviews, internship referrals and dedicated placement support." },
  { q: "Are classes live or recorded?", a: "Courses are pre-recorded HD video lessons you can watch anytime. Live mentorship sessions and Q&A are scheduled monthly." },
  { q: "What are the eligibility requirements?", a: "Anyone above 16 with a basic interest in the subject. No prior experience required for foundational courses." },
  { q: "How long is each course?", a: "Most courses run 4-8 weeks at a self-paced 4-6 hours per week. You have lifetime access so you can finish at your own speed." },
];

function Counter({ end, suffix = "", label }) {
  const [n, setN] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        const start = Date.now();
        const tick = () => {
          const p = Math.min(1, (Date.now() - start) / 1400);
          setN(Math.floor(end * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(tick);
        };
        tick();
        io.disconnect();
      }
    });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [end]);
  return (
    <Card ref={ref} className="p-4 md:p-8 text-center hover:shadow-lg transition-shadow min-w-0">
      <div className="font-display text-2xl sm:text-3xl md:text-5xl font-extrabold text-gradient leading-tight break-words">{n.toLocaleString()}{suffix}</div>
      <div className="text-[11px] sm:text-xs md:text-sm text-muted-foreground mt-1 md:mt-2 font-medium leading-tight">{label}</div>
    </Card>
  );
}

export default function Home() {
  const [courses, setCourses] = useState([]);
  const [contact, setContact] = useState({ name: "", email: "", message: "" });

  useEffect(() => { api.get("/courses").then((r) => setCourses(r.data)).catch(()=>{}); }, []);

  const sendContact = (e) => {
    e.preventDefault();
    toast.success("Thank you! We'll reach out within 24 hours.");
    setContact({ name: "", email: "", message: "" });
  };

  return (
    <PublicLayout>
      {/* Hero */}
      <section data-testid="hero-section" className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-sky-50 dark:from-blue-950/40 dark:via-background dark:to-slate-900">
        <div className="absolute inset-0 -z-10 grid-pattern opacity-30"/>
        <div className="absolute top-10 right-1/4 -z-10 w-[28rem] h-[28rem] bg-blue-400/30 dark:bg-blue-500/20 rounded-full blur-3xl animate-pulse"/>
        <div className="absolute bottom-10 left-1/4 -z-10 w-72 h-72 bg-sky-300/30 dark:bg-sky-500/15 rounded-full blur-3xl animate-pulse" style={{animationDelay:'1.5s'}}/>
        <div className="absolute inset-0 -z-10 opacity-40 dark:opacity-30" style={{
          backgroundImage: 'radial-gradient(circle at 20% 30%, rgba(59,130,246,0.15) 0, transparent 40%), radial-gradient(circle at 80% 70%, rgba(14,165,233,0.15) 0, transparent 40%)'
        }}/>
        <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-6 pb-10 md:pt-10 md:pb-14 grid lg:grid-cols-2 gap-12 items-center">
          <div>
          <Badge variant="outline" className="mb-6 border-blue-500/30 bg-blue-500/5 text-blue-600 dark:text-blue-400" data-testid="hero-badge">
            <Sparkles className="h-3 w-3 mr-1.5" /> India's career-focused learning platform
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05]">
            Build Skills.<br/>Build Careers.<br/><span className="text-gradient">Build Your Future.</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mt-6 leading-relaxed">
            Master AI, Data Science, Digital Marketing, Trading, Business Analytics, and Full Stack Development through practical industry-focused training.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link to="/courses"><Button size="lg" data-testid="hero-cta-courses" className="glow-primary">
              Explore Courses <ArrowRight className="ml-2 h-4 w-4" />
            </Button></Link>
            <Link to="/contact"><Button size="lg" variant="outline" data-testid="hero-cta-consult">Book Free Career Consultation</Button></Link>
            <a href="#" data-testid="hero-cta-brochure"><Button size="lg" variant="ghost" className="border border-border">Download Brochure</Button></a>
          </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="absolute -inset-8 bg-gradient-to-br from-blue-400/30 to-sky-300/30 dark:from-blue-500/20 dark:to-sky-500/20 rounded-[3rem] blur-3xl"/>
            <img src="https://images.unsplash.com/photo-1531297484001-80022131f5a1?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzZ8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwbGVhcm5pbmclMjBsYXB0b3AlMjBkYXJrJTIwbW9kZXJufGVufDB8fHx8MTc4MjA1MTAwMXww&ixlib=rb-4.1.0&q=85"
              alt="Students learning"
              className="relative rounded-3xl shadow-2xl shadow-blue-500/30 w-full h-[480px] object-cover border-4 border-white dark:border-blue-900/40"/>
            <div className="absolute -bottom-6 -left-6 bg-white dark:bg-card rounded-2xl shadow-2xl border border-border p-4 flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center"><Award className="h-6 w-6 text-emerald-600"/></div>
              <div><div className="font-bold text-sm">500+ Placements</div><div className="text-xs text-muted-foreground">across India</div></div>
            </div>
            <div className="absolute -top-6 -right-6 bg-white dark:bg-card rounded-2xl shadow-2xl border border-border p-4 flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center"><Sparkles className="h-6 w-6 text-blue-600"/></div>
              <div><div className="font-bold text-sm">10,000+ Learners</div><div className="text-xs text-muted-foreground">already enrolled</div></div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section data-testid="stats-section" className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          <Counter end={10000} suffix="+" label="Students"/>
          <Counter end={25} suffix="+" label="Industry Courses"/>
          <Counter end={500} suffix="+" label="Placement Opportunities"/>
          <Counter end={95} suffix="%" label="Student Satisfaction"/>
        </div>
      </section>

      {/* About */}
      <section data-testid="about-section" className="max-w-5xl mx-auto px-6 lg:px-12 py-10 text-center">
        <div className="text-xs uppercase tracking-[0.25em] text-blue-600 dark:text-blue-400 mb-3">About FutureOne</div>
        <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight mb-6">Building Skills That Matter</h2>
        <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl mx-auto">
          FutureOne is a career-focused learning platform helping students gain industry-ready skills in Trading, Digital Marketing, AI, Data Science, Business Analytics, and Full Stack Development. Our mission is to bridge the gap between education and industry.
        </p>
      </section>

      {/* Why Choose */}
      <section data-testid="why-section" className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
        <div className="text-center mb-12">
          <div className="text-xs uppercase tracking-[0.25em] text-blue-600 dark:text-blue-400 mb-3">Why FutureOne</div>
          <h2 className="font-display text-3xl md:text-5xl font-bold">Built for learners who mean business.</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ i: Icon, t, d }) => (
            <Card key={t} className="p-6 hover:shadow-lg hover:-translate-y-1 transition-all border-blue-100 dark:border-border">
              <div className="h-12 w-12 rounded-xl bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center mb-4">
                <Icon className="h-6 w-6 text-blue-600 dark:text-blue-400"/>
              </div>
              <h3 className="font-display font-bold text-lg mb-2">{t}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{d}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Learning Journey */}
      <section data-testid="journey-section" className="bg-blue-50/40 dark:bg-blue-950/10 py-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-12">
            <div className="text-xs uppercase tracking-[0.25em] text-blue-600 dark:text-blue-400 mb-3">Learning Journey</div>
            <h2 className="font-display text-3xl md:text-5xl font-bold">From signup to certified — in 5 steps.</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {steps.map(({ i: Icon, t, d }, idx) => (
              <Card key={t} className="p-6 text-center relative">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">{idx + 1}</div>
                <div className="h-12 w-12 mx-auto rounded-xl bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center mb-3 mt-2">
                  <Icon className="h-6 w-6 text-blue-600 dark:text-blue-400"/>
                </div>
                <div className="font-display font-bold">{t}</div>
                <p className="text-xs text-muted-foreground mt-1">{d}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section data-testid="featured-courses-section" className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
        <div className="flex items-end justify-between mb-12 gap-4 flex-wrap">
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-blue-600 dark:text-blue-400 mb-3">Featured Courses</div>
            <h2 className="font-display text-3xl md:text-5xl font-bold">Pick a track. Build a future.</h2>
          </div>
          <Link to="/courses" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {courses.map((c) => (
            <Link to={`/courses/${c.slug}`} key={c.id} data-testid={`course-card-${c.slug}`}
              className="group rounded-2xl border border-border bg-card hover:shadow-xl hover:border-blue-300 dark:hover:border-blue-500/50 transition-all duration-300 hover:-translate-y-1 overflow-hidden">
              <div className="aspect-[16/10] overflow-hidden">
                <img src={c.thumbnail} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-6">
                <Badge variant="outline" className="border-blue-500/30 text-blue-600 dark:text-blue-400 mb-3">{c.category}</Badge>
                <h3 className="font-display font-bold text-xl mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{c.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{c.description}</p>
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Play className="h-3 w-3"/>{c.lesson_count} lessons</span>
                    <span className="flex items-center gap-1"><FileText className="h-3 w-3"/>PDF</span>
                    <span className="flex items-center gap-1"><Award className="h-3 w-3"/>Cert</span>
                  </div>
                  <div className="font-display font-bold text-lg">₹{c.price}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Testimonials removed for compact layout */}
      {false && (<>{/*
      <section data-testid="testimonials-section" className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
        <div className="text-center mb-12">
          <div className="text-xs uppercase tracking-[0.25em] text-blue-600 dark:text-blue-400 mb-3">Student Stories</div>
          <h2 className="font-display text-3xl md:text-5xl font-bold">Real learners. Real outcomes.</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <Card key={i} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex gap-1 mb-4">
                {[0,1,2,3,4].map((s) => <Star key={s} className="h-4 w-4 fill-blue-500 text-blue-500" />)}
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

      {/* Placement & Career Support */}
      <section data-testid="placement-section" className="bg-gradient-to-br from-blue-600 to-sky-500 dark:from-blue-700 dark:to-sky-700 py-10 text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-12">
            <div className="text-xs uppercase tracking-[0.25em] text-blue-100 mb-3">Career Support</div>
            <h2 className="font-display text-3xl md:text-5xl font-bold">Placement & Career Support</h2>
            <p className="mt-3 text-blue-50 max-w-2xl mx-auto">Beyond learning — we help you land the role.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {["Resume Building","LinkedIn Optimization","Mock Interviews","Internship Support","Placement Assistance","Career Counseling"].map((t) => (
              <div key={t} className="rounded-xl p-5 bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/15 transition-colors">
                <CheckCircle2 className="h-6 w-6 mb-2"/>
                <div className="font-semibold">{t}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA before footer */}
      <section data-testid="cta-section" className="max-w-5xl mx-auto px-6 py-10 text-center">
        <h2 className="font-display text-3xl md:text-5xl font-extrabold mb-4">Ready to Build Your Future?</h2>
        <p className="text-muted-foreground mb-8">Join thousands of learners advancing their careers with FutureOne.</p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link to="/courses"><Button size="lg" className="glow-primary">Enroll Now</Button></Link>
          <a href="https://wa.me/919999999999" target="_blank" rel="noreferrer"><Button size="lg" variant="outline">WhatsApp Us</Button></a>
          <Link to="/contact"><Button size="lg" variant="outline">Book Free Consultation</Button></Link>
        </div>
      </section>

*/}</>)}
      {/* FAQ */}
      <section data-testid="faq-section" className="max-w-3xl mx-auto px-6 lg:px-12 py-10">
        <div className="text-center mb-10">
          <div className="text-xs uppercase tracking-[0.25em] text-blue-600 dark:text-blue-400 mb-3">FAQ</div>
          <h2 className="font-display text-3xl md:text-5xl font-bold">Frequently asked questions</h2>
        </div>
        <Accordion type="single" collapsible className="w-full" data-testid="faq-accordion">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`f${i}`}>
              <AccordionTrigger className="text-left font-display font-semibold" data-testid={`faq-q-${i}`}>{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Contact */}
      <section data-testid="contact-section" className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
        <div className="grid md:grid-cols-2 gap-10">
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-blue-600 dark:text-blue-400 mb-3">Contact Us</div>
            <h2 className="font-display text-3xl md:text-5xl font-bold mb-4">Talk to our team.</h2>
            <p className="text-muted-foreground mb-8">Have questions? We respond within 24 hours.</p>
            <div className="space-y-4">
              <a href="https://wa.me/919999999999" target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm hover:text-blue-600">
                <div className="h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center"><MessageCircle className="h-5 w-5 text-emerald-600"/></div>
                <div><div className="font-semibold">WhatsApp</div><div className="text-xs text-muted-foreground">+91 99999 99999</div></div>
              </a>
              <a href="mailto:hello@futureone.com" className="flex items-center gap-3 text-sm hover:text-blue-600">
                <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center"><Mail className="h-5 w-5 text-blue-600"/></div>
                <div><div className="font-semibold">Email</div><div className="text-xs text-muted-foreground">hello@futureone.com</div></div>
              </a>
            </div>
          </div>
          <Card className="p-8">
            <form onSubmit={sendContact} className="space-y-4">
              <Input data-testid="home-contact-name" placeholder="Your name" value={contact.name} onChange={(e)=>setContact({...contact, name:e.target.value})} required/>
              <Input data-testid="home-contact-email" type="email" placeholder="Email" value={contact.email} onChange={(e)=>setContact({...contact, email:e.target.value})} required/>
              <Textarea data-testid="home-contact-message" rows={4} placeholder="Your message" value={contact.message} onChange={(e)=>setContact({...contact, message:e.target.value})} required/>
              <Button type="submit" className="w-full glow-primary" data-testid="home-contact-submit">Send Message</Button>
            </form>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}
