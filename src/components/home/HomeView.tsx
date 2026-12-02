import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BookOpenCheck,
  Building2,
  ChartNoAxesColumnIncreasing,
  Clock3,
  CornerDownRight,
  Flag,
  Layers2,
  MessagesSquare,
} from 'lucide-react';
import { ACCOUNT, SELLER_PROFILES } from '../../fixtures/account';
import { SIGNAL_QUESTIONS, SMART_REPORT } from '../../fixtures/smartReport';
import { formatDate } from '../../lib/format';
import { workedExampleUrl } from '../../lib/example';
import { VIEWS, hrefFor } from '../../lib/router';
import { formatCount, summarizeSmartReport } from '../../rules/smartReport';
import { useStore } from '../../state/store';
import { useGuideDock } from '../GuideDock';
import { LandscapeCover } from './LandscapeCover';
import { LandscapeAtmosphere } from './LandscapeAtmosphere';
import './home.css';

const steps = {
  account: { icon: AudioLines, detail: 'Read the report' },
  rehearsal: { icon: MessagesSquare, detail: 'Practise discovery' },
  studio: { icon: Layers2, detail: 'Tailor the plan' },
  preview: { icon: BookOpenCheck, detail: 'Try the lesson' },
  review: { icon: Flag, detail: 'Measure the change' },
};

const report = summarizeSmartReport(SMART_REPORT);
const signals = report.workstreams.filter((row) => SIGNAL_QUESTIONS[row.id]);

function SignalToQuestion() {
  const [selected, setSelected] = useState(signals[0].id);
  const active = SIGNAL_QUESTIONS[selected];

  return (
    <section className="field-report" data-testid="hero-demo" aria-labelledby="snapshot-heading">
      <div className="field-card-heading">
        <div className="field-card-name">
          <ChartNoAxesColumnIncreasing aria-hidden="true" size={18} />
          <h2 id="snapshot-heading">Signal snapshot</h2>
        </div>
        <span className="field-micro">{SMART_REPORT.period.days}-day report</span>
      </div>
      <p className="field-panel-intro">
        Select a workstream to find a question for the sponsor. Shares cover all {formatCount(report.sessions)} Marketing sessions.
      </p>
      <div className="field-report-rows" role="group" aria-label="Workstreams by share of sessions">
        {signals.map((row) => (
          <button
            key={row.id}
            type="button"
            aria-pressed={selected === row.id}
            onClick={() => setSelected(row.id)}
            data-testid={`hero-row-${row.id}`}
            className="field-report-row"
          >
            <span className="field-row-label">{row.label}</span>
            <span className="field-bar" aria-hidden="true">
              <span style={{ width: `${row.sessionShare}%` }} />
            </span>
            <span className="field-share">{row.sessionShare}%</span>
          </button>
        ))}
      </div>
      <div className="overview-question" aria-live="polite">
        <span className="field-micro">
          <CornerDownRight size={14} aria-hidden="true" /> Discovery question
        </span>
        <p data-testid="hero-question">“{active.question}”</p>
      </div>
    </section>
  );
}

function AccountBrief() {
  const { state } = useStore();
  const guide = useGuideDock();
  const seller = SELLER_PROFILES[state.sellerProfileId];

  return (
    <section className="overview-brief" aria-labelledby="brief-heading">
      <div className="field-card-heading">
        <div className="field-card-name">
          <Building2 aria-hidden="true" size={18} />
          <h2 id="brief-heading">Account brief</h2>
        </div>
        <span className="field-micro">Synthetic</span>
      </div>
      <div className="overview-brief-main">
        <h3>{ACCOUNT.name}</h3>
        <p>
          {ACCOUNT.industry}, Claude {ACCOUNT.plan}
        </p>
        <dl className="field-facts">
          <div>
            <dt>Seller</dt>
            <dd>
              {seller.shortRole}, {seller.tenureLabel}
            </dd>
          </div>
          <div>
            <dt>Sponsor</dt>
            <dd>{ACCOUNT.sponsor.name}</dd>
          </div>
          <div>
            <dt>Next meeting</dt>
            <dd>
              {ACCOUNT.crm.stage}, {formatDate(ACCOUNT.crm.nextMeeting.date)}
            </dd>
          </div>
        </dl>
      </div>
      <button type="button" className="field-ask" onClick={() => guide.ask('what-is-fieldwork')} data-testid="hero-ask">
        Ask the guide <ArrowRight aria-hidden="true" size={15} />
      </button>
    </section>
  );
}

export function HomeView() {
  return (
    <div className="field-home" data-testid="home">
      <header className="field-home-heading">
        <div>
          <h1>Field overview</h1>
          <p>Your practice workspace for the next customer conversation.</p>
        </div>
        <span className="field-account-tag">
          <Building2 size={15} aria-hidden="true" /> {ACCOUNT.name}
        </span>
      </header>

      <LandscapeCover>
        <img
          className="field-cover-art"
          src={`${import.meta.env.BASE_URL}images/san-jacinto.webp`}
          alt="Engraving of Mount San Jacinto above Palm Springs, with an aerial tram on the rocky slope and wind turbines on the desert floor."
        />
        <LandscapeAtmosphere />
        <div className="field-cover-content">
          <p className="field-cover-label">
            <span aria-hidden="true" /> Active field guide
          </p>
          <h2 id="field-guide-heading">
            The discovery
            <br />
            <em>field guide.</em>
          </h2>
          <p className="field-cover-summary">
            Read a customer’s Claude usage report, rehearse discovery with their sponsor, and adapt the enablement plan.
          </p>
          <div className="field-cover-actions">
            <a className="field-start" href={hrefFor('account')} data-testid="start-guide">
              Open the Smart Report <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a className="field-example-link" href={workedExampleUrl(true)}>
              View worked example <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
          <p className="field-cover-place" aria-hidden="true">
            Mount San Jacinto, Palm Springs, California
          </p>
        </div>
      </LandscapeCover>

      <section className="field-journey" aria-labelledby="journey-heading">
        <div className="field-section-heading">
          <h2 id="journey-heading">Practice journey</h2>
          <span className="field-micro">
            <Clock3 size={13} aria-hidden="true" /> About 3 minutes, {VIEWS.length} steps
          </span>
        </div>
        <ol className="field-journey-steps">
          {VIEWS.map((view) => {
            const { icon: Icon, detail } = steps[view.id];
            return (
              <li key={view.id}>
                <a href={hrefFor(view.id)} className={`field-stop field-stop-${view.id}`} data-testid={`home-step-${view.id}`}>
                  <span className="field-stop-top">
                    <span className="field-stop-icon">
                      <Icon size={20} aria-hidden="true" strokeWidth={1.7} />
                    </span>
                    <span className="field-stop-number" aria-label={`Step ${view.step}`}>
                      {String(view.step).padStart(2, '0')}
                    </span>
                  </span>
                  <span className="field-stop-title">
                    {view.label}
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </span>
                  <span className="field-stop-detail">{detail}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="field-notes">
        <SignalToQuestion />
        <AccountBrief />
      </div>
    </div>
  );
}
