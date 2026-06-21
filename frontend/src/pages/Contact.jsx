import PublicLayout from "@/components/layout/PublicLayout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Mail, Phone, MapPin } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const submit = (e) => {
    e.preventDefault();
    toast.success("Thanks! We'll get back to you soon.");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <PublicLayout>
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-20 grid md:grid-cols-2 gap-12">
        <div>
          <div className="text-xs uppercase tracking-[0.25em] text-blue-400 mb-3">Contact Us</div>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold mb-6">Get in touch.</h1>
          <p className="text-muted-foreground mb-8">Questions about courses, payments, or partnerships? We respond within 24 hours.</p>
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3"><Mail className="h-4 w-4 text-blue-400"/>hello@futureone.com</div>
            <div className="flex items-center gap-3"><Phone className="h-4 w-4 text-blue-400"/>+91 99999 99999</div>
            <div className="flex items-center gap-3"><MapPin className="h-4 w-4 text-blue-400"/>Bengaluru, India</div>
          </div>
        </div>
        <Card className="p-8">
          <form onSubmit={submit} className="space-y-4">
            <Input data-testid="contact-name-input" placeholder="Your name" value={form.name} onChange={(e)=>setForm({...form, name:e.target.value})} required/>
            <Input data-testid="contact-email-input" type="email" placeholder="Email" value={form.email} onChange={(e)=>setForm({...form, email:e.target.value})} required/>
            <Textarea data-testid="contact-message-input" rows={5} placeholder="Your message" value={form.message} onChange={(e)=>setForm({...form, message:e.target.value})} required/>
            <Button type="submit" className="w-full glow-primary" data-testid="contact-submit-btn">Send Message</Button>
          </form>
        </Card>
      </section>
    </PublicLayout>
  );
}
