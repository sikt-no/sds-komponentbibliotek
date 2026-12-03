import { Field, Fieldset, InlineMessage, Label } from "@sikt/sd3-design-system";
import { useFieldset } from "@sikt/sds-form";

export const A = ({ error, hasError }: { error?: string; hasError: boolean }) => (
  <>
    <Field id="name" className="x"><Field.Label>Name</Field.Label><button>?</button><Field.Description>Full name</Field.Description>{error && <Field.ValidationMessage>{error}</Field.ValidationMessage>}
      <input id="name" />
    </Field>
    <Fieldset name="choices"><Fieldset.Legend>Choices</Fieldset.Legend><Fieldset.Description>Pick any</Fieldset.Description><Fieldset.Content>
      <input type="checkbox" />
    </Fieldset.Content></Fieldset>
    <InlineMessage variant="info">Hint</InlineMessage>
    <InlineMessage variant="critical" id="e">Wrong</InlineMessage>
    <InlineMessage variant={hasError ? "critical" : "info"}>Maybe</InlineMessage>
    <Label asChild><label htmlFor="x">Email
      <input id="x" />
    </label></Label>
  </>
);
