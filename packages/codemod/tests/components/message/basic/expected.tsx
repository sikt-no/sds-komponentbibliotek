import { StatusMessage, ApplicationStatus } from "@sikt/sd3-design-system";

export const A = ({ error }: { error?: string }) => (
  <>
    <ApplicationStatus variant="warning"><ApplicationStatus.Message>Planned maintenance</ApplicationStatus.Message><ApplicationStatus.Description><a href="/status">Status</a></ApplicationStatus.Description></ApplicationStatus>
    <StatusMessage role="alert" variant="success"><StatusMessage.Description>Saved</StatusMessage.Description></StatusMessage>
    <StatusMessage variant="critical" role="status"><StatusMessage.Description>Could not save, <a href="/help">get help</a></StatusMessage.Description></StatusMessage>
    <StatusMessage role="alert" variant="critical"><StatusMessage.Description>{error}</StatusMessage.Description></StatusMessage>
    <StatusMessage aria-live="polite" tabIndex={-1} variant="critical"><StatusMessage.Body><p>Fix these errors:</p>
      <ul>
        <li>Name is required</li>
      </ul></StatusMessage.Body></StatusMessage>
    <StatusMessage variant="info" className="x"><StatusMessage.Description>Read this first</StatusMessage.Description><StatusMessage.Body><button>Go</button></StatusMessage.Body></StatusMessage>
  </>
);
