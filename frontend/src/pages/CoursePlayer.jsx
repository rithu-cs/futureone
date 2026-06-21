import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";
import { Play, Lock, CheckCircle2, FileText, Download, ChevronRight, Award } from "lucide-react";
import { toast } from "sonner";

function isYouTube(url) {
  return /youtube\.com|youtu\.be/.test(url || "");
}
function youtubeEmbed(url) {
  if (url.includes("/embed/")) return url;
  const m = url.match(/(?:youtu\.be\/|v=)([\w-]+)/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : url;
}

export default function CoursePlayer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const videoRef = useRef(null);

  const load = async () => {
    try {
      const { data } = await api.get(`/me/courses/${id}`);
      setCourse(data);
      const next = data.lessons.find((l) => l.unlocked && !l.completed) || data.lessons[0];
      setActiveLesson((cur) => cur ? data.lessons.find(l => l.id === cur.id) || next : next);
    } catch (e) {
      toast.error("Cannot access course");
      navigate("/dashboard");
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  const markProgress = async (percent) => {
    if (!activeLesson) return;
    try {
      await api.post("/me/progress", { lesson_id: activeLesson.id, watch_percent: percent });
      await load();
    } catch {}
  };

  const onHtmlVideoTime = () => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const pct = (v.currentTime / v.duration) * 100;
    if (pct >= 80 && !activeLesson.completed) {
      markProgress(pct);
    }
  };

  if (!course) return <div className="min-h-screen bg-background"><Navbar/><div className="pt-32 text-center text-muted-foreground">Loading…</div></div>;

  const yt = activeLesson && isYouTube(activeLesson.video_url);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 md:pt-32 max-w-7xl mx-auto px-4 lg:px-8 grid lg:grid-cols-[1fr_360px] gap-6 pb-20">
        <div>
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")} className="mb-3" data-testid="back-to-dashboard">← Dashboard</Button>
          <Badge variant="outline" className="border-blue-500/30 text-blue-400">{course.category}</Badge>
          <h1 className="font-display text-2xl md:text-3xl font-bold mt-2">{course.title}</h1>
          <div className="flex items-center gap-3 mt-2 mb-4">
            <Progress value={course.progress_percent} className="h-2 flex-1"/>
            <span className="text-sm text-muted-foreground">{course.progress_percent}% complete</span>
          </div>

          {activeLesson && (
            <Card className="overflow-hidden">
              <div className="aspect-video bg-black">
                {yt ? (
                  <iframe data-testid="lesson-iframe" key={activeLesson.id} title={activeLesson.title} src={youtubeEmbed(activeLesson.video_url)}
                    className="w-full h-full" frameBorder="0" allow="autoplay; encrypted-media" allowFullScreen/>
                ) : (
                  <video ref={videoRef} data-testid="lesson-video" key={activeLesson.id} src={activeLesson.video_url} controls className="w-full h-full"
                    onTimeUpdate={onHtmlVideoTime} onEnded={() => markProgress(100)}/>
                )}
              </div>
              <div className="p-5 border-t border-border flex items-center justify-between flex-wrap gap-3">
                <div>
                  <div className="text-xs uppercase tracking-wider text-blue-400">Now playing</div>
                  <h2 className="font-display font-bold text-xl">{activeLesson.title}</h2>
                </div>
                <div className="flex gap-2">
                  {activeLesson.pdf_url && (
                    <a href={activeLesson.pdf_url} target="_blank" rel="noopener" data-testid="lesson-pdf-download">
                      <Button variant="outline"><FileText className="h-4 w-4 mr-2"/>Notes PDF</Button>
                    </a>
                  )}
                  {yt && (
                    <Button onClick={() => markProgress(100)} data-testid="mark-complete-btn">
                      <CheckCircle2 className="h-4 w-4 mr-2"/>Mark Complete
                    </Button>
                  )}
                </div>
              </div>
              <div className="p-5 text-xs text-muted-foreground bg-muted/30 border-t border-border">
                💡 Watch 80% of this lesson to unlock the next. For YouTube videos, click <strong>Mark Complete</strong> after watching.
              </div>
            </Card>
          )}

          {course.progress_percent >= 100 && (
            <Card className="p-6 mt-6 glass">
              <div className="flex items-center gap-3">
                <Award className="h-10 w-10 text-blue-400"/>
                <div className="flex-1">
                  <div className="font-display font-bold text-lg">Course completed!</div>
                  <div className="text-sm text-muted-foreground">Your certificate is now available in your dashboard.</div>
                </div>
                <Button onClick={() => navigate("/dashboard")} data-testid="view-cert-btn">View Certificate</Button>
              </div>
            </Card>
          )}
        </div>

        <aside>
          <Card className="p-4">
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Lessons</div>
            <div className="space-y-1 max-h-[70vh] overflow-y-auto pr-2" data-testid="lessons-sidebar">
              {course.lessons.map((l, idx) => {
                const isActive = activeLesson?.id === l.id;
                return (
                  <button key={l.id} onClick={() => l.unlocked && setActiveLesson(l)} disabled={!l.unlocked}
                    data-testid={`lesson-item-${idx}`}
                    className={`w-full text-left p-3 rounded-lg flex items-center gap-3 transition-colors text-sm ${
                      isActive ? "bg-blue-500/15 border border-blue-500/30" : l.unlocked ? "hover:bg-muted" : "opacity-50 cursor-not-allowed"
                    }`}>
                    <div className="flex-shrink-0">
                      {l.completed ? <CheckCircle2 className="h-4 w-4 text-emerald-400"/> :
                       !l.unlocked ? <Lock className="h-4 w-4 text-muted-foreground"/> :
                       <Play className="h-4 w-4 text-blue-400"/>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="truncate font-medium">{l.title}</div>
                      <div className="text-xs text-muted-foreground">{Math.round((l.duration_sec||600)/60)} min · {Math.round(l.watch_percent)}%</div>
                    </div>
                    <ChevronRight className="h-3 w-3 text-muted-foreground"/>
                  </button>
                );
              })}
            </div>
          </Card>
        </aside>
      </main>
    </div>
  );
}
