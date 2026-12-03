import {
  Alert,
  ApplicationStatus,
  ErrorSummary,
  GuidePanel,
} from "@sikt/sds-message";
import "@sikt/sds-message/dist/index.css";

export const A = ({ error }: { error?: string }) => (
  <>
    <ApplicationStatus variant="warning" callToAction={<a href="/status">Status</a>}>
      Planned maintenance
    </ApplicationStatus>
    <Alert variant="success">Saved</Alert>
    <Alert variant="critical" role="status">
      Could not save, <a href="/help">get help</a>
    </Alert>
    <Alert variant="critical">{error}</Alert>
    <ErrorSummary>
      <p>Fix these errors:</p>
      <ul>
        <li>Name is required</li>
      </ul>
    </ErrorSummary>
    <GuidePanel variant="info" className="x" callToAction={<button>Go</button>}>
      Read this first
    </GuidePanel>
  </>
);
