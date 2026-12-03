import { TextArea, TextInput, type TextAreaProps } from "@sikt/sds-input";

export const A = ({ error, set }: { error?: string; set: (v: string) => void }) => (
  <>
    <TextArea
      label="About"
      helpText="A few words"
      errorText={error}
      rows={5}
      className="x"
      onChange={(event, value) => set(value)}
    />
    <TextArea aria-labelledby="h" icon={<b />} />
    <TextInput label="Name" />
  </>
);
export type P = TextAreaProps;
