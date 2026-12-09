// TEMPORARY. Shows every shared component with sample props so each one can be
// compared with the prototype. Delete this folder before the demo (step 11).

import PageTitle from "@/components/layout/PageTitle";
import ScoreShape from "@/components/members/ScoreShape";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ListCard from "@/components/ui/ListCard";
import SearchBar from "@/components/ui/SearchBar";
import StatCard from "@/components/ui/StatCard";
import StatGrid from "@/components/ui/StatGrid";
import Tag from "@/components/ui/Tag";
import Toggle from "@/components/ui/Toggle";

function Heading({ children }: { children: string }) {
  return (
    <h3 className="mt-12 mb-4 font-mono text-[11px] tracking-[0.16em] text-muted uppercase">
      {children}
    </h3>
  );
}

export default function DevPage() {
  return (
    <>
      <PageTitle
        title="Components (temporary)"
        subtitle="Compare each one with the prototype. Delete this page before the demo."
      />

      <Heading>StatGrid and StatCard: default</Heading>
      <StatGrid>
        <StatCard label="Fragile members" value={612} note="▲ 38 since May" noteTone="bad" />
        <StatCard label="Surveyed users" value="31%" note="▲ 6 pts since May" noteTone="good" />
        <StatCard label="Asked for help" value={23} note="9 unanswered" noteTone="bad" />
        <StatCard label="Healthy members" value={700} note="▲ 6 pts since May" noteTone="good" />
      </StatGrid>

      <Heading>StatGrid size small (Did it Work)</Heading>
      <StatGrid size="small">
        <StatCard
          label="Members on a health-positive product"
          value="2,918"
          note="68% of the branch"
        />
        <StatCard
          label="Average member score lift"
          value="+4.9 pts"
          valueTone="good"
          note="▲ 1.3 vs last quarter"
          noteTone="good"
        />
        <StatCard
          label="Loan losses avoided, estimate"
          value="₱2.4M"
          valueTone="good"
          note="rolling 12 months"
          noteTone="good"
        />
        <StatCard
          label="Products dragging health down"
          value={1}
          valueTone="bad"
          note="flagged below"
          noteTone="bad"
        />
      </StatGrid>

      <Heading>SearchBar</Heading>
      <SearchBar />

      <Heading>ListCard with subtitle, Toggle in the right slot, rows, Tags, Buttons</Heading>
      <ListCard
        title="They came to you"
        subtitle="Cheaper and better timed than any list the model can build"
        action={
          <Toggle
            label="Show requests"
            defaultValue="unanswered"
            options={[
              { value: "unanswered", label: "Unanswered (9)" },
              { value: "all", label: "All (23)" },
            ]}
          />
        }
      >
        <div className="border-b border-rule px-7 pt-[22px] pb-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-[16px] font-semibold text-ink">Luz Amparo</span>{" "}
              <span className="text-[13.5px] text-muted">· Salvacion</span>{" "}
              <Tag label="Outside debt" />
            </div>
            <span className="font-mono text-[12.5px] whitespace-nowrap text-muted">2 hours ago</span>
          </div>
          <q className="mt-3 mb-4 block text-[16px] text-ink">
            Nagkuha ko ug utang sa gawas para sa tuition. Dili nako kaya bayran tanan.
          </q>
          <div className="flex flex-wrap gap-3">
            <Button variant="soft">Book a visit</Button>
            <Button>Reply in the app</Button>
          </div>
        </div>
        <div className="flex items-center gap-6 px-7 py-4">
          <ScoreShape parts={{ dayToDay: 41, resilience: 28, goals: 55, confidence: 47 }} />
          <div>
            <div className="text-[16px] font-semibold text-ink">Marilou Bantayan</div>
            <div className="mt-0.5 mb-1.5 text-[13.5px] text-muted">Fisherfolk · Tibungco</div>
            <Tag label="Fragile" />
            <Tag label="Exposed" />
            <Tag label="Surveyed" />
          </div>
        </div>
      </ListCard>

      <Heading>ListCard: title only, empty state</Heading>
      <ListCard title="Ranked by need">
        <EmptyState message="No unanswered requests" />
      </ListCard>

      <Heading>Tag: every type</Heading>
      <div>
        <Tag label="Fragile" />
        <Tag label="Exposed" />
        <Tag label="Surveyed" />
        <Tag label="Estimated" />
        <Tag label="Outside debt" />
        <Tag label="Lost income" />
        <Tag label="Benefits" />
        <Tag label="Product change" />
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        <Tag label="High" kind="high" />
        <Tag label="Moderate" kind="moderate" />
        <Tag label="Low" kind="low" />
      </div>

      <Heading>Button</Heading>
      <div className="flex flex-wrap gap-3">
        <Button>Whole country</Button>
        <Button variant="soft">Our branches</Button>
      </div>

      <Heading>Toggle (map)</Heading>
      <Toggle
        label="Map shows"
        defaultValue="fragile"
        options={[
          { value: "fragile", label: "Fragile members" },
          { value: "members", label: "Member count" },
        ]}
      />

      <Heading>ScoreShape: scores 39, 40, 59, 60, 5, 100</Heading>
      <div className="flex flex-wrap gap-10">
        <ScoreShape parts={{ dayToDay: 39, resilience: 40, goals: 59, confidence: 60 }} />
        <ScoreShape parts={{ dayToDay: 5, resilience: 100, goals: 22, confidence: 78 }} />
        <ScoreShape parts={{ dayToDay: 44, resilience: 30, goals: 50, confidence: 38 }} />
        <ScoreShape parts={{ dayToDay: 82, resilience: 74, goals: 68, confidence: 90 }} />
      </div>
    </>
  );
}
