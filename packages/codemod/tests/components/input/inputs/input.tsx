import { EmailInput, Input, NumberInput, PasswordInput, SearchInput, TelInput, TextInput } from "@sikt/sds-input";

export const A = ({ error, set, kind }: { error?: string; set: (v: string) => void; kind: "date" | "time" }) => (
  <>
    <TextInput label="Name" errorText={error} onChange={(event, value) => set(value)} />
    <EmailInput label="Email" helpText="We won't share it" />
    <NumberInput label="Age" min={0} className="x" />
    <PasswordInput label="Password" icon={<b />} />
    <TelInput aria-labelledby="phone" />
    <TextInput label="Url" type="url" />
    <Input label="Generic" type="date" />
    <Input label="Plain" />
    <Input label="Kind" type={kind} />
    <Input aria-labelledby="s" type="search" />
    <SearchInput label="Search" />
  </>
);
