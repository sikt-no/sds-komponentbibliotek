import { SearchField, Input as Sd3Input, Field, Button } from "@sikt/sd3-design-system";
import { Input } from "@sikt/sds-input";
import { SearchIcon } from "@sikt/sds-icons";

export const A = ({ error, set }: { error?: string; set: (v: string) => void }) => (
  <>
    <Field><Field.Label>Name</Field.Label>{error && <Field.ValidationMessage>{error}</Field.ValidationMessage>}<Sd3Input type="text" onChange={(event) => { const value = event.target.value; return set(value); }} /></Field>
    <Field><Field.Label>Email</Field.Label><Field.Description>We won't share it</Field.Description><Sd3Input type="email" /></Field>
    <Field className="x"><Field.Label>Age</Field.Label><Sd3Input type="number" min={0} /></Field>
    <Field><Field.Label>Password</Field.Label><Sd3Input type="password" /></Field>
    <Sd3Input type="tel" aria-labelledby="phone" />
    <Field><Field.Label>Url</Field.Label><Sd3Input type="url" /></Field>
    <Input label="Generic" type="date" />
    <Field id="search-12"><Field.Label>Search</Field.Label><SearchField><input type="search" id="search-12" /><SearchField.Divider /><Button type="button" size="small" variant="tertiary" aria-label="Søk"><Button.Icon><SearchIcon /></Button.Icon></Button></SearchField></Field>
  </>
);
