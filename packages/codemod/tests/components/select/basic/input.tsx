import { Select } from "@sikt/sds-select";
import "@sikt/sds-select/dist/index.css";

export const A = ({ error }: { error?: string }) => (
  <Select
    label="Country"
    helpText="Where you live"
    errorText={error}
    className="x"
    name="country"
    onChange={(event, value) => console.log(value)}
    options={[
      { label: "Norway", value: "no" },
      { label: "Nordic", options: [{ label: "Sweden", value: "se" }] },
    ]}
  />
);
