import { useState } from "react";
import PublicLayout from "@/components/layout/PublicLayout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, ShieldCheck } from "lucide-react";
import api from "@/lib/api";

export default function VerifyCertificate() {
  const [code, setCode] = useState("");
  const [cert, setCert] = useState(null);
  const [error, setError] = useState("");
  const verify = async (e) => {
    e?.preventDefault();
    setError(""); setCert(null);
    try {
      const { data } = await api.get(`/certificates/verify/${code}`);
      setCert(data);
    } catch { setError("Certificate not found or invalid."); }
  };
  return (
    <PublicLayout>
      <section className="max-w-3xl mx-auto px-6 py-20">
        <div className="text-xs uppercase tracking-[0.25em] text-blue-400 mb-3">Verification</div>
        <h1 className="font-display text-4xl md:text-5xl font-extrabold mb-4">Verify a FutureOne Certificate</h1>
        <p className="text-muted-foreground mb-8">Enter the unique certificate ID printed at the bottom of the certificate.</p>
        <Card className="p-8">
          <form onSubmit={verify} className="flex gap-2">
            <Input data-testid="verify-code-input" placeholder="FO-XXXXXXXX-YYYYMM" value={code} onChange={(e)=>setCode(e.target.value.toUpperCase())}/>
            <Button type="submit" data-testid="verify-submit-btn" className="glow-primary"><ShieldCheck className="h-4 w-4 mr-2"/>Verify</Button>
          </form>
          {error && <div className="mt-6 flex items-center gap-3 p-4 rounded-lg border border-red-500/30 bg-red-500/10 text-red-300" data-testid="verify-error">
            <XCircle className="h-5 w-5"/><div>{error}</div>
          </div>}
          {cert && <div className="mt-6 p-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10" data-testid="verify-result">
            <div className="flex items-center gap-2 text-emerald-300 mb-4"><CheckCircle2 className="h-5 w-5"/><span className="font-semibold">Verified — Authentic Certificate</span></div>
            <div className="space-y-1 text-sm">
              <div><span className="text-muted-foreground">Student:</span> <span className="font-semibold">{cert.student_name}</span></div>
              <div><span className="text-muted-foreground">Course:</span> <span className="font-semibold">{cert.course_title}</span></div>
              <div><span className="text-muted-foreground">Issued:</span> {cert.issued_at?.slice(0,10)}</div>
              <div><span className="text-muted-foreground">Certificate ID:</span> <span className="font-mono">{cert.cert_id}</span></div>
            </div>
          </div>}
        </Card>
      </section>
    </PublicLayout>
  );
}
