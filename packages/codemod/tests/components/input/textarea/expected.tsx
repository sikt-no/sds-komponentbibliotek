import { Textarea, Input, Field, type TextareaProps as TextAreaProps } from "@sikt/sd3-design-system";

export const A = ({ error, set }: { error?: string; set: (v: string) => void }) => (
  <>
    <Field className="x"><Field.Label>About</Field.Label><Field.Description>A few words</Field.Description>{error && <Field.ValidationMessage>{error}</Field.ValidationMessage>}<Textarea rows={5} onChange={(event) => { const value = event.target.value; return set(value); }} /></Field>
    <Textarea aria-labelledby="h" />
    <Field><Field.Label>Name</Field.Label><Input type="text" /></Field>
  </>
);
export type P = TextAreaProps;
