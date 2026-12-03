import { RadioFieldset, RadioInput, type RadioInputProps } from "@sikt/sds-radio";
import "@sikt/sds-radio/dist/index.css";

const cities = ["Oslo", "Bergen"];

export const A = ({ city, setCity, error }: { city: string; setCity: (v: string) => void; error?: string }) => (
  <>
    <RadioFieldset legend="City" helpText="Where you live" errorText={error} name="city" value={city} onChange={(event) => setCity(event.target.value)}>
      {cities.map((c) => (
        <RadioInput key={c} label={c} value={c} />
      ))}
    </RadioFieldset>
    <RadioFieldset legend="Size" value={city}>
      <RadioInput label="Small" value="s" />
    </RadioFieldset>
    <RadioInput label="Alone" value="x" checked error onChange={(event, value) => setCity(value)} />
  </>
);
export type P = RadioInputProps;
