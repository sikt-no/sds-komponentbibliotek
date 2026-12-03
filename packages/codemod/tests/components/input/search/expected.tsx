import { SearchField, Field, Button } from "@sikt/sd3-design-system";
import { StarIcon, CloseIcon, SearchIcon } from "@sikt/sds-icons";

export const A = ({ q, setQ, clear, search }: { q: string; setQ: (v: string) => void; clear: () => void; search: () => void }) => (
  <>
    <Field id="search-6"><Field.Label>Search</Field.Label><Field.Description>Name or id</Field.Description><SearchField onSubmit={(event) => event.preventDefault()}><input type="search" id="search-6" aria-describedby="search-6-description" value={q} onChange={(event) => { const value = event.target.value; return setQ(value); }} />{q && <Button type="button" size="small" variant="tertiary" theme="neutral" aria-label="Clear" onClick={clear}><Button.Icon><CloseIcon /></Button.Icon></Button>}<SearchField.Divider /><Button type="submit" size="small" variant="tertiary" aria-label="Search" onClick={search}><Button.Icon><SearchIcon /></Button.Icon></Button></SearchField></Field>
    <SearchField onSubmit={(event) => event.preventDefault()}><input type="search" aria-labelledby="h" name="q" /><SearchField.Divider /><Button type="button" size="small" variant="tertiary" aria-label="Søk"><Button.Icon><SearchIcon /></Button.Icon></Button></SearchField>
    <StarIcon />
  </>
);

export const B = ({ q, help, err }: { q?: string; help?: string; err?: string }) => (
  <>
    <Field id="search-21">{help && <Field.Description>{help}</Field.Description>}{err && <Field.ValidationMessage>{err}</Field.ValidationMessage>}<SearchField onSubmit={(event) => event.preventDefault()}><input type="search" id="search-21" aria-describedby={help ? "search-21-description" : undefined} aria-errormessage={err ? "search-21-validation" : undefined} aria-invalid={Boolean(err)} aria-label="Søk" value={q ?? ""} onChange={async (e) => { const v = e.target.value; await Promise.resolve(v); }} />{(q ?? "") && <Button type="button" size="small" variant="tertiary" theme="neutral" aria-label="Tøm søketekst"><Button.Icon><CloseIcon /></Button.Icon></Button>}<SearchField.Divider /><Button type="button" size="small" variant="tertiary" aria-label="Søk"><Button.Icon><SearchIcon /></Button.Icon></Button></SearchField></Field>
  </>
);
