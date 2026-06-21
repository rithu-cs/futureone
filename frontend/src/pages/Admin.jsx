import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import api, { formatApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { BarChart3, Users, BookOpen, CreditCard, Award, Tag, Bell, Trash2, Edit, Plus } from "lucide-react";

export default function Admin() {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [payments, setPayments] = useState([]);
  const [certs, setCerts] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [anns, setAnns] = useState([]);
  const [revenue, setRevenue] = useState([]);

  const reload = async () => {
    const [s, st, c, p, ce, co, an, rev] = await Promise.all([
      api.get("/admin/stats"), api.get("/admin/students"), api.get("/courses"),
      api.get("/admin/payments"), api.get("/admin/certificates"),
      api.get("/admin/coupons"), api.get("/admin/announcements"), api.get("/admin/reports/revenue"),
    ]);
    setStats(s.data); setStudents(st.data); setCourses(c.data); setPayments(p.data);
    setCerts(ce.data); setCoupons(co.data); setAnns(an.data); setRevenue(rev.data);
  };
  useEffect(() => { reload().catch(e => toast.error(formatApiError(e.response?.data?.detail))); }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar/>
      <main className="pt-24 md:pt-32 pb-16 max-w-7xl mx-auto px-6 lg:px-12">
        <div className="text-xs uppercase tracking-[0.25em] text-blue-400 mb-2">Admin Console</div>
        <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-2">Welcome, {user?.full_name}</h1>
        <p className="text-muted-foreground mb-8 capitalize">{user?.role?.replace("_", " ")}</p>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
          <Card className="p-5"><div className="text-xs uppercase text-muted-foreground tracking-wider">Students</div><div className="font-display text-3xl font-bold mt-1">{stats.total_students || 0}</div></Card>
          <Card className="p-5"><div className="text-xs uppercase text-muted-foreground tracking-wider">Revenue</div><div className="font-display text-3xl font-bold mt-1">₹{stats.total_revenue || 0}</div></Card>
          <Card className="p-5"><div className="text-xs uppercase text-muted-foreground tracking-wider">Courses</div><div className="font-display text-3xl font-bold mt-1">{stats.total_courses || 0}</div></Card>
          <Card className="p-5"><div className="text-xs uppercase text-muted-foreground tracking-wider">Certificates</div><div className="font-display text-3xl font-bold mt-1">{stats.total_certificates || 0}</div></Card>
          <Card className="p-5"><div className="text-xs uppercase text-muted-foreground tracking-wider">Enrollments</div><div className="font-display text-3xl font-bold mt-1">{stats.total_enrollments || 0}</div></Card>
        </div>

        <Tabs defaultValue="courses">
          <TabsList data-testid="admin-tabs" className="flex flex-wrap mb-8">
            <TabsTrigger value="courses" data-testid="admin-tab-courses"><BookOpen className="h-4 w-4 mr-2"/>Courses</TabsTrigger>
            <TabsTrigger value="students" data-testid="admin-tab-students"><Users className="h-4 w-4 mr-2"/>Students</TabsTrigger>
            <TabsTrigger value="payments" data-testid="admin-tab-payments"><CreditCard className="h-4 w-4 mr-2"/>Payments</TabsTrigger>
            <TabsTrigger value="certs" data-testid="admin-tab-certs"><Award className="h-4 w-4 mr-2"/>Certificates</TabsTrigger>
            <TabsTrigger value="coupons" data-testid="admin-tab-coupons"><Tag className="h-4 w-4 mr-2"/>Coupons</TabsTrigger>
            <TabsTrigger value="anns" data-testid="admin-tab-announcements"><Bell className="h-4 w-4 mr-2"/>Announcements</TabsTrigger>
            <TabsTrigger value="reports" data-testid="admin-tab-reports"><BarChart3 className="h-4 w-4 mr-2"/>Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="courses"><CoursesManager courses={courses} reload={reload}/></TabsContent>
          <TabsContent value="students"><StudentsTable students={students}/></TabsContent>
          <TabsContent value="payments"><PaymentsTable payments={payments}/></TabsContent>
          <TabsContent value="certs"><CertsTable certs={certs}/></TabsContent>
          <TabsContent value="coupons"><CouponsManager coupons={coupons} reload={reload}/></TabsContent>
          <TabsContent value="anns"><AnnouncementsManager anns={anns} courses={courses} reload={reload}/></TabsContent>
          <TabsContent value="reports"><RevenueReport revenue={revenue}/></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function CoursesManager({ courses, reload }) {
  const [editing, setEditing] = useState(null);
  const [lessonsOf, setLessonsOf] = useState(null);
  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button onClick={() => setEditing({})} data-testid="new-course-btn"><Plus className="h-4 w-4 mr-2"/>New Course</Button>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {courses.map((c) => (
          <Card key={c.id} className="p-5">
            <div className="flex gap-3">
              <img src={c.thumbnail} className="w-20 h-20 rounded object-cover" alt=""/>
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-bold truncate">{c.title}</h3>
                <div className="text-xs text-muted-foreground">₹{c.price} · {c.lesson_count} lessons · {c.category}</div>
                <div className="flex gap-2 mt-2 flex-wrap">
                  <Button size="sm" variant="outline" onClick={() => setEditing(c)} data-testid={`edit-course-${c.slug}`}><Edit className="h-3 w-3 mr-1"/>Edit</Button>
                  <Button size="sm" variant="outline" onClick={() => setLessonsOf(c)} data-testid={`lessons-course-${c.slug}`}>Lessons</Button>
                  <Button size="sm" variant="ghost" className="text-red-400" data-testid={`delete-course-${c.slug}`}
                    onClick={async () => { if (confirm("Delete course and all lessons?")) { await api.delete(`/admin/courses/${c.id}`); reload(); toast.success("Deleted"); } }}>
                    <Trash2 className="h-3 w-3"/>
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
      {editing && <CourseEditor course={editing} onClose={() => { setEditing(null); reload(); }}/>}
      {lessonsOf && <LessonsEditor course={lessonsOf} onClose={() => { setLessonsOf(null); reload(); }}/>}
    </div>
  );
}

function CourseEditor({ course, onClose }) {
  const [form, setForm] = useState({
    title: course.title || "", slug: course.slug || "", description: course.description || "",
    price: course.price || 999, thumbnail: course.thumbnail || "", category: course.category || "General",
    is_published: course.is_published !== false,
  });
  const save = async () => {
    try {
      if (course.id) await api.put(`/admin/courses/${course.id}`, form);
      else await api.post("/admin/courses", form);
      toast.success("Saved"); onClose();
    } catch (e) { toast.error(formatApiError(e.response?.data?.detail)); }
  };
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-xl">
        <DialogHeader><DialogTitle>{course.id ? "Edit" : "New"} Course</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Title</Label><Input value={form.title} onChange={(e)=>setForm({...form, title:e.target.value})} data-testid="course-edit-title"/></div>
          <div><Label>Slug</Label><Input value={form.slug} onChange={(e)=>setForm({...form, slug:e.target.value})} data-testid="course-edit-slug"/></div>
          <div><Label>Description</Label><Textarea rows={3} value={form.description} onChange={(e)=>setForm({...form, description:e.target.value})}/></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Price (₹)</Label><Input type="number" value={form.price} onChange={(e)=>setForm({...form, price:+e.target.value})}/></div>
            <div><Label>Category</Label><Input value={form.category} onChange={(e)=>setForm({...form, category:e.target.value})}/></div>
          </div>
          <div><Label>Thumbnail URL</Label><Input value={form.thumbnail} onChange={(e)=>setForm({...form, thumbnail:e.target.value})}/></div>
          <div className="flex items-center justify-between"><Label>Published</Label><Switch checked={form.is_published} onCheckedChange={(v)=>setForm({...form, is_published:v})}/></div>
          <Button onClick={save} className="w-full" data-testid="course-edit-save">Save</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function LessonsEditor({ course, onClose }) {
  const [lessons, setLessons] = useState([]);
  const [form, setForm] = useState({ title: "", video_url: "", pdf_url: "", duration_sec: 600, order: 1 });
  const load = async () => {
    const { data } = await api.get(`/courses/${course.id}`);
    setLessons(data.lessons);
    setForm((f) => ({ ...f, order: (data.lessons.length || 0) + 1 }));
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);
  const add = async () => {
    try { await api.post(`/admin/courses/${course.id}/lessons`, form); toast.success("Added"); setForm({ title: "", video_url: "", pdf_url: "", duration_sec: 600, order: form.order+1 }); load(); }
    catch (e) { toast.error(formatApiError(e.response?.data?.detail)); }
  };
  const del = async (id) => { await api.delete(`/admin/lessons/${id}`); load(); };
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Lessons — {course.title}</DialogTitle></DialogHeader>
        <div className="space-y-2 mb-6">
          {lessons.map((l) => (
            <div key={l.id} className="flex items-center gap-2 p-2 rounded border border-border">
              <span className="text-xs text-muted-foreground w-6">{l.order}</span>
              <span className="flex-1 text-sm truncate">{l.title}</span>
              <Button size="sm" variant="ghost" className="text-red-400" onClick={() => del(l.id)} data-testid={`delete-lesson-${l.id}`}><Trash2 className="h-3 w-3"/></Button>
            </div>
          ))}
        </div>
        <div className="border-t border-border pt-4 space-y-2">
          <div className="text-sm font-semibold">Add lesson</div>
          <Input placeholder="Title" value={form.title} onChange={(e)=>setForm({...form, title:e.target.value})} data-testid="lesson-title-input"/>
          <Input placeholder="Video URL (YouTube/Vimeo embed or .mp4)" value={form.video_url} onChange={(e)=>setForm({...form, video_url:e.target.value})} data-testid="lesson-video-input"/>
          <Input placeholder="PDF Notes URL (optional)" value={form.pdf_url} onChange={(e)=>setForm({...form, pdf_url:e.target.value})}/>
          <div className="grid grid-cols-2 gap-2">
            <Input type="number" placeholder="Duration (sec)" value={form.duration_sec} onChange={(e)=>setForm({...form, duration_sec:+e.target.value})}/>
            <Input type="number" placeholder="Order" value={form.order} onChange={(e)=>setForm({...form, order:+e.target.value})}/>
          </div>
          <Button onClick={add} className="w-full" data-testid="lesson-add-btn">Add Lesson</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function StudentsTable({ students }) {
  return (
    <Card className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
          <tr><th className="p-4">Name</th><th className="p-4">Email</th><th className="p-4">Mobile</th><th className="p-4">Enrolled</th><th className="p-4">Joined</th></tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id} className="border-b border-border/50">
              <td className="p-4">{s.full_name}</td><td className="p-4">{s.email}</td>
              <td className="p-4">{s.mobile}</td><td className="p-4">{s.enrolled_courses}</td>
              <td className="p-4 text-muted-foreground">{s.created_at?.slice(0,10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function PaymentsTable({ payments }) {
  return (
    <Card className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
          <tr><th className="p-4">Order</th><th className="p-4">Student</th><th className="p-4">Course</th><th className="p-4">Amount</th><th className="p-4">Status</th><th className="p-4">Date</th></tr>
        </thead>
        <tbody>
          {payments.map((p) => (
            <tr key={p.order_id} className="border-b border-border/50">
              <td className="p-4 font-mono text-xs">{p.order_id.slice(0, 16)}</td>
              <td className="p-4">{p.student?.full_name}</td><td className="p-4">{p.course_title}</td>
              <td className="p-4">₹{p.amount}</td>
              <td className="p-4"><Badge variant={p.status==="paid"?"default":"outline"}>{p.status}</Badge></td>
              <td className="p-4 text-muted-foreground">{p.created_at?.slice(0,10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function CertsTable({ certs }) {
  return (
    <Card className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
          <tr><th className="p-4">Cert ID</th><th className="p-4">Student</th><th className="p-4">Course</th><th className="p-4">Issued</th></tr>
        </thead>
        <tbody>
          {certs.map((c) => (
            <tr key={c.cert_id} className="border-b border-border/50">
              <td className="p-4 font-mono">{c.cert_id}</td><td className="p-4">{c.student_name}</td>
              <td className="p-4">{c.course_title}</td><td className="p-4">{c.issued_at?.slice(0,10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function CouponsManager({ coupons, reload }) {
  const [form, setForm] = useState({ code: "", discount_percent: 10, active: true, max_uses: 0 });
  const add = async () => {
    try { await api.post("/admin/coupons", form); toast.success("Created"); reload(); setForm({ code: "", discount_percent: 10, active: true, max_uses: 0 }); }
    catch (e) { toast.error(formatApiError(e.response?.data?.detail)); }
  };
  const del = async (id) => { await api.delete(`/admin/coupons/${id}`); reload(); };
  return (
    <div className="grid md:grid-cols-[1fr_320px] gap-6">
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr><th className="p-4">Code</th><th className="p-4">Discount</th><th className="p-4">Uses</th><th className="p-4">Active</th><th className="p-4"></th></tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id} className="border-b border-border/50">
                <td className="p-4 font-mono font-bold">{c.code}</td>
                <td className="p-4">{c.discount_percent}%</td>
                <td className="p-4">{c.uses || 0}{c.max_uses ? ` / ${c.max_uses}` : ""}</td>
                <td className="p-4"><Badge variant={c.active?"default":"outline"}>{c.active?"Active":"Inactive"}</Badge></td>
                <td className="p-4"><Button size="sm" variant="ghost" className="text-red-400" onClick={() => del(c.id)}><Trash2 className="h-3 w-3"/></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Card className="p-5 space-y-3 h-fit">
        <div className="font-display font-bold text-lg">New Coupon</div>
        <Input placeholder="CODE" value={form.code} onChange={(e)=>setForm({...form, code:e.target.value.toUpperCase()})} data-testid="coupon-code-input"/>
        <Input type="number" placeholder="Discount %" value={form.discount_percent} onChange={(e)=>setForm({...form, discount_percent:+e.target.value})} data-testid="coupon-discount-input"/>
        <Input type="number" placeholder="Max uses (0 = unlimited)" value={form.max_uses} onChange={(e)=>setForm({...form, max_uses:+e.target.value})}/>
        <div className="flex items-center justify-between"><Label>Active</Label><Switch checked={form.active} onCheckedChange={(v)=>setForm({...form, active:v})}/></div>
        <Button onClick={add} className="w-full" data-testid="coupon-create-btn">Create</Button>
      </Card>
    </div>
  );
}

function AnnouncementsManager({ anns, courses, reload }) {
  const [form, setForm] = useState({ title: "", message: "", course_id: null });
  const add = async () => {
    try { await api.post("/admin/announcements", form); toast.success("Posted"); reload(); setForm({ title: "", message: "", course_id: null }); }
    catch (e) { toast.error(formatApiError(e.response?.data?.detail)); }
  };
  const del = async (id) => { await api.delete(`/admin/announcements/${id}`); reload(); };
  return (
    <div className="grid md:grid-cols-[1fr_360px] gap-6">
      <div className="space-y-3">
        {anns.map((a) => (
          <Card key={a.id} className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs text-muted-foreground">{a.created_at?.slice(0,10)}{a.course_id ? " · Course" : " · Global"}</div>
                <div className="font-display font-bold text-lg">{a.title}</div>
                <p className="text-sm text-muted-foreground mt-1">{a.message}</p>
              </div>
              <Button size="sm" variant="ghost" className="text-red-400" onClick={()=>del(a.id)}><Trash2 className="h-3 w-3"/></Button>
            </div>
          </Card>
        ))}
        {anns.length === 0 && <p className="text-center p-8 text-muted-foreground">No announcements yet.</p>}
      </div>
      <Card className="p-5 space-y-3 h-fit">
        <div className="font-display font-bold text-lg">New Announcement</div>
        <Input placeholder="Title" value={form.title} onChange={(e)=>setForm({...form, title:e.target.value})} data-testid="ann-title-input"/>
        <Textarea rows={4} placeholder="Message" value={form.message} onChange={(e)=>setForm({...form, message:e.target.value})} data-testid="ann-message-input"/>
        <select className="w-full p-2 rounded-md bg-background border border-border text-sm"
          value={form.course_id || ""} onChange={(e)=>setForm({...form, course_id:e.target.value || null})}>
          <option value="">All Students (Global)</option>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        <Button onClick={add} className="w-full" data-testid="ann-create-btn">Post Announcement</Button>
      </Card>
    </div>
  );
}

function RevenueReport({ revenue }) {
  const total = revenue.reduce((s, r) => s + r.revenue, 0);
  return (
    <Card className="p-6">
      <div className="font-display font-bold text-2xl mb-4">Revenue Report</div>
      <div className="font-display text-4xl font-extrabold mb-6">₹{total}</div>
      <table className="w-full text-sm">
        <thead className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
          <tr><th className="p-3">Course</th><th className="p-3">Sales</th><th className="p-3">Revenue</th></tr>
        </thead>
        <tbody>
          {revenue.map((r) => (
            <tr key={r.course_id} className="border-b border-border/50">
              <td className="p-3">{r.course_title}</td><td className="p-3">{r.sales}</td><td className="p-3 font-semibold">₹{r.revenue}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
