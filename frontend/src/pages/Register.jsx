import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PublicLayout from "@/components/layout/PublicLayout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({ full_name: "", email: "", mobile: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    const r = await register(form);
    setLoading(false);
    if (r.ok) { toast.success("Welcome to FutureOne!"); navigate("/dashboard"); }
    else setError(r.error);
  };

  return (
    <PublicLayout>
      <section className="max-w-md mx-auto px-6 py-20">
        <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-2">Create your account</h1>
        <p className="text-muted-foreground mb-8">Start learning in 60 seconds.</p>
        <Card className="p-8">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" data-testid="register-name-input" required value={form.full_name} onChange={(e)=>setForm({...form, full_name:e.target.value})}/>
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" data-testid="register-email-input" required value={form.email} onChange={(e)=>setForm({...form, email:e.target.value})}/>
            </div>
            <div>
              <Label htmlFor="mobile">Mobile</Label>
              <Input id="mobile" data-testid="register-mobile-input" required value={form.mobile} onChange={(e)=>setForm({...form, mobile:e.target.value})}/>
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" data-testid="register-password-input" required minLength={6} value={form.password} onChange={(e)=>setForm({...form, password:e.target.value})}/>
            </div>
            {error && <div className="text-sm text-red-400" data-testid="register-error">{error}</div>}
            <Button type="submit" className="w-full glow-primary" disabled={loading} data-testid="register-submit-btn">
              {loading ? "Creating…" : "Create Account"}
            </Button>
          </form>
          <p className="text-sm text-muted-foreground mt-6 text-center">
            Already a member? <Link to="/login" className="text-blue-400 hover:underline">Sign in</Link>
          </p>
        </Card>
      </section>
    </PublicLayout>
  );
}
