import { SearchInput } from "@sikt/sds-input";
import { StarIcon } from "@sikt/sds-icons";

export const A = ({ q, setQ, clear, search }: { q: string; setQ: (v: string) => void; clear: () => void; search: () => void }) => (
  <>
    <SearchInput
      label="Search"
      helpText="Name or id"
      value={q}
      onChange={(event, value) => setQ(value)}
      clearActionProps={{ onClick: clear, "aria-label": "Clear" }}
      actionProps={{ onClick: search, "aria-label": "Search", type: "submit" }}
    />
    <SearchInput aria-labelledby="h" name="q" />
    <StarIcon />
  </>
);

export const B = ({ q, help, err }: { q?: string; help?: string; err?: string }) => (
  <>
    <SearchInput aria-label="Søk" helpText={help} errorText={err} value={q ?? ""} onChange={async (e, v) => { await Promise.resolve(v); }} />
  </>
);
