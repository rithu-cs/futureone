import { Link } from "react-router-dom";
import { GraduationCap, Github, Twitter, Linkedin, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer data-testid="main-footer" className="border-t border-border bg-background/60">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <Link to="/" className="flex items-center gap-2 mb-4">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-display font-extrabold text-lg">FutureOne</span>
              <span className="text-[10px] tracking-[0.25em] uppercase text-muted-foreground">Do for Future</span>
            </div>
          </Link>
          <p className="text-sm text-muted-foreground max-w-md leading-relaxed mb-4">
            India's modern learning platform for ambitious learners. Master trading, marketing and AI engineering with curated, project-based courses.
          </p>
          <div className="flex flex-col gap-1 text-sm text-muted-foreground">
            <div className="flex items-center gap-2"><Mail className="h-3.5 w-3.5"/>hello@futureone.com</div>
          </div>
          <div className="flex gap-3 mt-3">
            <a href="#" className="hover:text-foreground text-muted-foreground"><Twitter className="h-4 w-4" /></a>
            <a href="#" className="hover:text-foreground text-muted-foreground"><Linkedin className="h-4 w-4" /></a>
            <a href="#" className="hover:text-foreground text-muted-foreground"><Github className="h-4 w-4" /></a>
          </div>
        </div>
        <div>
          <h4 className="font-display font-semibold mb-4 text-sm uppercase tracking-wider">Explore</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/about" className="hover:text-foreground">About</Link></li>
            <li><Link to="/courses" className="hover:text-foreground">Courses</Link></li>
            <li><Link to="/#faq-section" className="hover:text-foreground">FAQ</Link></li>
            <li><Link to="/verify" className="hover:text-foreground">Verify Certificate</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-semibold mb-4 text-sm uppercase tracking-wider">Legal</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><a href="#" className="hover:text-foreground">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-foreground">Terms &amp; Conditions</a></li>
            <li><a href="#" className="hover:text-foreground">Refund Policy</a></li>
            <li><Link to="/contact" className="hover:text-foreground">Contact</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} FutureOne. Built for the next generation of learners.
      </div>
    </footer>
  );
}
