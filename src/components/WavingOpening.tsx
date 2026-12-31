import { ArrowDown, ArrowUpRight } from "lucide-react";
import WavingPortfolioLanding from "@/components/ui/waving-portfolio-landing";
import { profile } from "@/lib/portfolio";

/** Original uploaded poster by Kedhareswer, personalized for Issam. */
export function WavingOpening() {
  return (
    <div className="py-4">
      <WavingPortfolioLanding
        name="Issam Ahmad"
        year="2026"
        roles={["Full-stack developer", "Real-time & AI tools"]}
        title="Issam Ahmad — Developer Portfolio"
        signature="ISSAM/AHMAD"
        greeting="Hey, welcome!"
      />
      <div className="waving-bottom">
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">Computer Science at Wilfrid Laurier. Award-winning hackathon builds. Here to make useful things — and help people along the way.</p>
        <div className="flex flex-wrap items-center gap-5">
          <a className="waving-cta" href={`mailto:${profile.email}?subject=Opportunity%20for%20Issam`}>Let's work together <ArrowUpRight className="size-5" /></a>
          <a href="#work" className="inline-flex items-center gap-2 text-sm font-medium">Explore work <ArrowDown className="size-4" /></a>
        </div>
      </div>
    </div>
  );
}
