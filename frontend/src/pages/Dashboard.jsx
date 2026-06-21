import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Award, Bell, BookOpen, CreditCard, Download, User as UserIcon, Play, ArrowRight } from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [enrolls, setEnrolls] = useState([]);
  const [certs, setCerts] = useState([]);
  const [payments, setPayments] = useState([]);
  const [anns, setAnns] = useState([]);
  const [profileForm, setProfileForm] = useState({ full_name: "", mobile: "" });

  useEffect(() => {
    if (user) {
      setProfileForm({ full_name: user.full_name, mobile: user.mobile });
      Promise.all([
        api.get("/me/enrollments").then(r => setEnrolls(r.data)),
        api.get("/me/certificates").then(r => setCerts(r.data)),
        api.get("/me/payments").then(r => setPayments(r.data)),
        api.get("/me/announcements").then(r => setAnns(r.data)),
      ]).catch(()=>{});
    }
  }, [user]);

  const downloadCert = async (cert) => {
    try {
      const res = await api.get(`/certificates/${cert.cert_id}/download`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a"); a.href = url; a.download = `${cert.cert_id}.pdf`; a.click();
    } catch { toast.error("Failed to download"); }
  };

  const saveProfile = async () => {
    try {
      const { data } = await api.put("/me/profile", profileForm);
      setUser(data);
      toast.success("Profile updated");
    } catch { toast.error("Update failed"); }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 md:pt-32 pb-20 max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-blue-400 mb-2">Dashboard</div>
            <h1 className="font-display text-3xl md:text-4xl font-extrabold">Hello, {user?.full_name?.split(" ")[0]} 👋</h1>
          </div>
          <Link to="/courses"><Button variant="outline" data-testid="dashboard-explore-btn">Explore courses <ArrowRight className="ml-2 h-4 w-4"/></Button></Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <Card className="p-5"><div className="text-xs uppercase tracking-wider text-muted-foreground">Enrolled</div><div className="font-display text-3xl font-bold mt-1">{enrolls.length}</div></Card>
          <Card className="p-5"><div className="text-xs uppercase tracking-wider text-muted-foreground">Certificates</div><div className="font-display text-3xl font-bold mt-1">{certs.length}</div></Card>
          <Card className="p-5"><div className="text-xs uppercase tracking-wider text-muted-foreground">Payments</div><div className="font-display text-3xl font-bold mt-1">{payments.length}</div></Card>
          <Card className="p-5"><div className="text-xs uppercase tracking-wider text-muted-foreground">Announcements</div><div className="font-display text-3xl font-bold mt-1">{anns.length}</div></Card>
        </div>

        <Tabs defaultValue="courses">
          <TabsList data-testid="dashboard-tabs" className="grid grid-cols-2 md:grid-cols-5 mb-8">
            <TabsTrigger value="courses" data-testid="tab-my-courses"><BookOpen className="h-4 w-4 mr-2"/>My Courses</TabsTrigger>
            <TabsTrigger value="certs" data-testid="tab-certs"><Award className="h-4 w-4 mr-2"/>Certificates</TabsTrigger>
            <TabsTrigger value="payments" data-testid="tab-payments"><CreditCard className="h-4 w-4 mr-2"/>Payments</TabsTrigger>
            <TabsTrigger value="anns" data-testid="tab-announcements"><Bell className="h-4 w-4 mr-2"/>Announcements</TabsTrigger>
            <TabsTrigger value="profile" data-testid="tab-profile"><UserIcon className="h-4 w-4 mr-2"/>Profile</TabsTrigger>
          </TabsList>

          <TabsContent value="courses">
            {enrolls.length === 0 ? (
              <Card className="p-12 text-center">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-3"/>
                <p className="text-muted-foreground mb-4">You haven't enrolled in any courses yet.</p>
                <Link to="/courses"><Button data-testid="empty-explore-btn">Browse courses</Button></Link>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {enrolls.map((c) => (
                  <Card key={c.id} className="p-6 hover:border-blue-500/50 transition-all">
                    <div className="flex gap-4">
                      <img src={c.thumbnail} alt="" className="w-24 h-24 rounded-lg object-cover"/>
                      <div className="flex-1 min-w-0">
                        <Badge variant="outline" className="border-blue-500/30 text-blue-400 text-[10px]">{c.category}</Badge>
                        <h3 className="font-display font-bold text-lg mt-2 truncate">{c.title}</h3>
                        <div className="text-xs text-muted-foreground mb-3">{c.completed_lessons}/{c.lesson_count} lessons</div>
                        <Progress value={c.progress_percent} className="h-2"/>
                        <div className="flex items-center justify-between mt-3">
                          <div className="text-xs text-muted-foreground">{c.progress_percent}% complete</div>
                          <Button size="sm" onClick={() => navigate(`/dashboard/course/${c.id}`)} data-testid={`continue-${c.id}`}>
                            <Play className="h-3 w-3 mr-1"/>Continue
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="certs">
            {certs.length === 0 ? <p className="text-muted-foreground p-12 text-center">Complete a course to earn your first certificate.</p> :
              <div className="grid md:grid-cols-2 gap-4">
                {certs.map((c) => (
                  <Card key={c.cert_id} className="p-6 flex items-center justify-between">
                    <div>
                      <div className="text-xs uppercase tracking-wider text-blue-400">Certificate</div>
                      <div className="font-display font-bold text-lg">{c.course_title}</div>
                      <div className="text-xs text-muted-foreground mt-1">ID: {c.cert_id}</div>
                    </div>
                    <Button onClick={()=>downloadCert(c)} data-testid={`download-cert-${c.cert_id}`}><Download className="h-4 w-4 mr-2"/>PDF</Button>
                  </Card>
                ))}
              </div>}
          </TabsContent>

          <TabsContent value="payments">
            <Card className="overflow-x-auto">
              <table className="w-full text-sm" data-testid="payments-table">
                <thead className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <tr><th className="p-4">Order ID</th><th className="p-4">Course</th><th className="p-4">Amount</th><th className="p-4">Status</th><th className="p-4">Date</th></tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.order_id} className="border-b border-border/50">
                      <td className="p-4 font-mono text-xs">{p.order_id.slice(0, 18)}…</td>
                      <td className="p-4">{p.course_title}</td>
                      <td className="p-4">₹{p.amount}</td>
                      <td className="p-4"><Badge variant={p.status === "paid" ? "default" : "outline"}>{p.status}</Badge></td>
                      <td className="p-4 text-muted-foreground">{p.created_at?.slice(0,10)}</td>
                    </tr>
                  ))}
                  {payments.length === 0 && <tr><td colSpan="5" className="p-12 text-center text-muted-foreground">No payments yet.</td></tr>}
                </tbody>
              </table>
            </Card>
          </TabsContent>

          <TabsContent value="anns">
            <div className="space-y-3">
              {anns.length === 0 && <p className="text-muted-foreground p-12 text-center">No announcements yet.</p>}
              {anns.map((a) => (
                <Card key={a.id} className="p-5">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                    <Bell className="h-3 w-3"/>{a.created_at?.slice(0,10)}
                  </div>
                  <div className="font-display font-bold text-lg">{a.title}</div>
                  <p className="text-sm text-muted-foreground mt-1">{a.message}</p>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="profile">
            <Card className="p-6 max-w-xl space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">Email</label>
                <Input value={user?.email} disabled/>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Full Name</label>
                <Input data-testid="profile-name" value={profileForm.full_name} onChange={(e)=>setProfileForm({...profileForm, full_name:e.target.value})}/>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Mobile</label>
                <Input data-testid="profile-mobile" value={profileForm.mobile} onChange={(e)=>setProfileForm({...profileForm, mobile:e.target.value})}/>
              </div>
              <Button onClick={saveProfile} data-testid="profile-save-btn" className="glow-primary">Save Changes</Button>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
