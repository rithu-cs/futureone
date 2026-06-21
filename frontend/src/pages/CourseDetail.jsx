import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PublicLayout from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Play, FileText, Award, ShieldCheck, Lock, Tag, CheckCircle2 } from "lucide-react";
import api, { formatApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export default function CourseDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [coupon, setCoupon] = useState("");
  const [couponInfo, setCouponInfo] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/courses/${slug}`).then((r) => setCourse(r.data));
  }, [slug]);

  useEffect(() => {
    if (user && course) {
      api.get("/me/enrollments").then((r) => {
        setEnrolled(r.data.some((c) => c.id === course.id));
      }).catch(()=>{});
    }
  }, [user, course]);

  const applyCoupon = async () => {
    if (!coupon || !course) return;
    try {
      const { data } = await api.post("/coupons/validate", { code: coupon, course_id: course.id });
      setCouponInfo(data);
      toast.success(`Coupon applied: ${data.discount_percent}% off`);
    } catch (e) {
      setCouponInfo(null);
      toast.error(formatApiError(e.response?.data?.detail));
    }
  };

  const buyNow = async () => {
    if (!user) { navigate("/login"); return; }
    setLoading(true);
    try {
      const { data: order } = await api.post("/payments/create-order", { course_id: course.id, coupon_code: couponInfo?.code });
      if (order.mock_mode) {
        // Mock payment - directly verify
        await api.post("/payments/verify", { order_id: order.order_id });
        toast.success("Payment successful! Course enrolled.");
        navigate(`/dashboard/course/${course.id}`);
        return;
      }
      // Real Razorpay flow
      if (!window.Razorpay) {
        toast.error("Razorpay SDK failed to load. Please refresh.");
        return;
      }
      const rzp = new window.Razorpay({
        key: order.key_id,
        amount: order.amount * 100,
        currency: "INR",
        name: "FutureOne",
        description: order.course_title,
        order_id: order.order_id,
        handler: async (response) => {
          await api.post("/payments/verify", {
            order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          toast.success("Payment successful!");
          navigate(`/dashboard/course/${course.id}`);
        },
        prefill: { name: user.full_name, email: user.email, contact: user.mobile },
        theme: { color: "#2563EB" },
      });
      rzp.open();
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail));
    } finally { setLoading(false); }
  };

  if (!course) return <PublicLayout><div className="p-20 text-center text-muted-foreground">Loading…</div></PublicLayout>;

  const finalAmount = couponInfo ? couponInfo.final_amount : course.price;

  return (
    <PublicLayout>
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-16 grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <Badge variant="outline" className="border-blue-500/30 text-blue-400">{course.category}</Badge>
          <h1 className="font-display text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">{course.title}</h1>
          <p className="text-lg text-muted-foreground leading-relaxed">{course.description}</p>

          <div className="aspect-video rounded-2xl overflow-hidden border border-border">
            <img src={course.thumbnail} alt="" className="w-full h-full object-cover"/>
          </div>

          <Card className="p-6">
            <h2 className="font-display font-bold text-2xl mb-4 flex items-center gap-2"><Play className="h-5 w-5 text-blue-400"/>Curriculum ({course.lessons.length} lessons)</h2>
            <ul className="divide-y divide-border" data-testid="course-curriculum-list">
              {course.lessons.map((l, idx) => (
                <li key={l.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs text-muted-foreground w-6">{String(idx+1).padStart(2,"0")}</span>
                    <Lock className="h-4 w-4 text-muted-foreground"/>
                    <span className="text-sm truncate">{l.title}</span>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">{Math.round((l.duration_sec||600)/60)} min</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <aside className="lg:sticky lg:top-28 self-start">
          <Card className="p-6 glass">
            <div className="flex items-baseline gap-2">
              <div className="font-display text-4xl font-extrabold">₹{finalAmount}</div>
              {couponInfo && <div className="text-muted-foreground line-through">₹{course.price}</div>}
            </div>
            <p className="text-xs text-muted-foreground mb-6 mt-1">One-time payment, lifetime access.</p>

            {enrolled ? (
              <Button className="w-full glow-primary" onClick={() => navigate(`/dashboard/course/${course.id}`)} data-testid="course-go-to-course-btn">
                Go to Course
              </Button>
            ) : (
              <Button className="w-full glow-primary" disabled={loading} onClick={buyNow} data-testid="course-buy-now-btn">
                {loading ? "Processing…" : `Buy Now • ₹${finalAmount}`}
              </Button>
            )}

            <div className="mt-4 flex gap-2">
              <Input data-testid="coupon-input" placeholder="Coupon code" value={coupon} onChange={(e)=>setCoupon(e.target.value)} />
              <Button variant="outline" onClick={applyCoupon} data-testid="coupon-apply-btn"><Tag className="h-4 w-4"/></Button>
            </div>
            {couponInfo && <div className="mt-2 text-xs text-emerald-400 flex items-center gap-1"><CheckCircle2 className="h-3 w-3"/>{couponInfo.discount_percent}% off applied</div>}

            <div className="mt-6 space-y-3 text-sm">
              <div className="flex gap-2 items-center"><Play className="h-4 w-4 text-blue-400"/> {course.lessons.length} HD video lessons</div>
              <div className="flex gap-2 items-center"><FileText className="h-4 w-4 text-blue-400"/> Downloadable PDF notes</div>
              <div className="flex gap-2 items-center"><Award className="h-4 w-4 text-blue-400"/> Verified certificate</div>
              <div className="flex gap-2 items-center"><ShieldCheck className="h-4 w-4 text-blue-400"/> Lifetime access</div>
            </div>
          </Card>
        </aside>
      </section>
    </PublicLayout>
  );
}
