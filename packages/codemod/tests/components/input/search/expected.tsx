import { SearchField, Field, Button } from "@sikt/sd3-design-system";
import { StarIcon, CloseIcon, SearchIcon } from "@sikt/sds-icons";

export const A = ({ q, setQ, clear, search }: { q: string; setQ: (v: string) => void; clear: () => void; search: () => void }) => (
  <>
    <Field id="search-6"><Field.Label>Search</Field.Label><Field.Description>Name or id</Field.Description><SearchField><input type="search" id="search-6" aria-describedby="search-6-description" value={q} onChange={(event) => { const value = event.target.value; return setQ(value); }} />{q && <Button type="button" size="small" variant="tertiary" theme="neutral" aria-label="Clear" onClick={clear}><Button.Icon><CloseIcon /></Button.Icon></Button>}<SearchField.Divider /><Button type="submit" size="small" variant="tertiary" aria-label="Search" onClick={search}><Button.Icon><SearchIcon /></Button.Icon></Button></SearchField></Field>
    <SearchField><input type="search" aria-labelledby="h" name="q" /><SearchField.Divider /><Button type="button" size="small" variant="tertiary" aria-label="Søk"><Button.Icon><SearchIcon /></Button.Icon></Button></SearchField>
    <StarIcon />
  </>
);
