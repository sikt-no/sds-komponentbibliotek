import { SearchField, Input, Field, Button } from "@sikt/sd3-design-system";
import { SearchIcon } from "@sikt/sds-icons";

export const A = ({ error, set, kind }: { error?: string; set: (v: string) => void; kind: "date" | "time" }) => (
  <>
    <Field><Field.Label>Name</Field.Label>{error && <Field.ValidationMessage>{error}</Field.ValidationMessage>}<Input type="text" onChange={(event) => { const value = event.target.value; return set(value); }} /></Field>
    <Field><Field.Label>Email</Field.Label><Field.Description>We won't share it</Field.Description><Input type="email" /></Field>
    <Field className="x"><Field.Label>Age</Field.Label><Input type="number" min={0} /></Field>
    <Field><Field.Label>Password</Field.Label><Input type="password" /></Field>
    <Input type="tel" aria-labelledby="phone" />
    <Field><Field.Label>Url</Field.Label><Input type="url" /></Field>
    <Field><Field.Label>Generic</Field.Label><Input type="date" /></Field>
    <Field><Field.Label>Plain</Field.Label><Input /></Field>
    <Field><Field.Label>Kind</Field.Label><Input type={kind} /></Field>
    <SearchField onSubmit={(event) => event.preventDefault()}><input type="search" aria-labelledby="s" /><SearchField.Divider /><Button type="button" size="small" variant="tertiary" aria-label="Søk"><Button.Icon><SearchIcon /></Button.Icon></Button></SearchField>
    <Field id="search-15"><Field.Label>Search</Field.Label><SearchField onSubmit={(event) => event.preventDefault()}><input type="search" id="search-15" /><SearchField.Divider /><Button type="button" size="small" variant="tertiary" aria-label="Søk"><Button.Icon><SearchIcon /></Button.Icon></Button></SearchField></Field>
  </>
);
