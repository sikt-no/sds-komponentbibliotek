import { Radio, Fieldset, type RadioProps as RadioInputProps } from "@sikt/sd3-design-system";

const cities = ["Oslo", "Bergen"];

export const A = ({ city, setCity, error }: { city: string; setCity: (v: string) => void; error?: string }) => (
  <>
    <Fieldset><Fieldset.Legend>City</Fieldset.Legend><Fieldset.Description>Where you live</Fieldset.Description>{error && <Fieldset.ValidationMessage>{error}</Fieldset.ValidationMessage>}<Fieldset.Content>
      {cities.map((c) => (
        <Radio name="city" checked={city === c} onChange={(event) => setCity(event.target.value)} aria-invalid={Boolean(error)} key={c} value={c}>{c}</Radio>
      ))}
    </Fieldset.Content></Fieldset>
    <Fieldset><Fieldset.Legend>Size</Fieldset.Legend><Fieldset.Content>
      <Radio name="radio-13" checked={city === "s"} value="s">Small</Radio>
    </Fieldset.Content></Fieldset>
    <Radio value="x" checked aria-invalid onChange={(event) => { const value = event.target.value; return setCity(value); }}>Alone</Radio>
  </>
);
export type P = RadioInputProps;
