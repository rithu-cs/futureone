import PublicLayout from "@/components/layout/PublicLayout";

export default function About() {
  return (
    <PublicLayout>
      <section className="max-w-4xl mx-auto px-6 lg:px-12 py-20">
        <div className="text-xs uppercase tracking-[0.25em] text-blue-400 mb-3">About</div>
        <h1 className="font-display text-4xl md:text-6xl font-extrabold mb-6">Built for the next generation of Indian learners.</h1>
        <p className="text-lg text-muted-foreground leading-relaxed mb-6">
          FutureOne is a modern learning institute on a mission to help ambitious learners across India build the skills that matter in the next decade — trading, marketing and AI engineering.
        </p>
        <p className="text-lg text-muted-foreground leading-relaxed mb-6">
          We obsess over outcomes. Every course is project-based. Every lesson is taught by a practitioner. And every learner gets a verifiable certificate they can flex on LinkedIn.
        </p>
        <h2 className="font-display text-2xl md:text-3xl font-bold mt-12 mb-4">Our principles</h2>
        <ul className="space-y-3 text-muted-foreground">
          <li>• Outcomes &gt; theory. We measure success by what learners build.</li>
          <li>• Less but better. 3 focused tracks, not 30 generic ones.</li>
          <li>• Modern, mobile-first experience — works on the device you actually use.</li>
          <li>• Lifetime access. No recurring fees, no platform tax.</li>
        </ul>
      </section>
    </PublicLayout>
  );
}
