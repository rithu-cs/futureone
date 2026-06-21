import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PublicLayout from "@/components/layout/PublicLayout";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Play, FileText, Search } from "lucide-react";
import api from "@/lib/api";

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [q, setQ] = useState("");

  useEffect(() => { api.get("/courses").then((r) => setCourses(r.data)); }, []);

  const filtered = courses.filter((c) => c.title.toLowerCase().includes(q.toLowerCase()) || c.category?.toLowerCase().includes(q.toLowerCase()));

  return (
    <PublicLayout>
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-16">
        <div className="text-xs uppercase tracking-[0.25em] text-blue-400 mb-3">All Courses</div>
        <h1 className="font-display text-4xl md:text-6xl font-extrabold mb-4">Browse our curriculum</h1>
        <p className="text-muted-foreground text-lg max-w-2xl">Project-based courses designed to build real skills you can show in a portfolio, interview or business.</p>

        <div className="relative max-w-md mt-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
          <Input data-testid="courses-search-input" value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search courses…" className="pl-9"/>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
          {filtered.map((c) => (
            <Link key={c.id} to={`/courses/${c.slug}`} data-testid={`course-list-${c.slug}`}
              className="group block rounded-2xl border border-border bg-card overflow-hidden hover:border-blue-500/50 hover:-translate-y-1 transition-all">
              <div className="aspect-[16/10] overflow-hidden">
                <img src={c.thumbnail} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform"/>
              </div>
              <div className="p-6">
                <Badge variant="outline" className="border-blue-500/30 text-blue-400 mb-3">{c.category}</Badge>
                <h3 className="font-display font-bold text-xl mb-2 group-hover:text-blue-400">{c.title}</h3>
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
    </PublicLayout>
  );
}
