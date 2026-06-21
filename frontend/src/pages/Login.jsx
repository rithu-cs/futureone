import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PublicLayout from "@/components/layout/PublicLayout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    const r = await login(form.identifier, form.password);
    setLoading(false);
    if (r.ok) {
      toast.success("Welcome back!");
      if (r.user.role === "super_admin" || r.user.role === "staff_admin" || r.user.role === "trainer") navigate("/admin");
      else navigate("/dashboard");
    } else {
      setError(r.error);
    }
  };

  return (
    <PublicLayout>
      <section className="max-w-md mx-auto px-6 py-20">
        <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-2">Welcome back</h1>
        <p className="text-muted-foreground mb-8">Login with email or mobile number.</p>
        <Card className="p-8">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label htmlFor="identifier">Email or Mobile</Label>
              <Input id="identifier" data-testid="login-identifier-input" required
                value={form.identifier} onChange={(e)=>setForm({...form, identifier:e.target.value})}
                placeholder="you@futureone.com or 9876543210"/>
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" data-testid="login-password-input" required
                value={form.password} onChange={(e)=>setForm({...form, password:e.target.value})}/>
            </div>
            {error && <div className="text-sm text-red-400" data-testid="login-error">{error}</div>}
            <Button type="submit" className="w-full glow-primary" disabled={loading} data-testid="login-submit-btn">
              {loading ? "Signing in…" : "Sign In"}
            </Button>
          </form>
          <p className="text-sm text-muted-foreground mt-6 text-center">
            New here? <Link to="/register" className="text-blue-400 hover:underline">Create an account</Link>
          </p>
        </Card>
      </section>
    </PublicLayout>
  );
}
