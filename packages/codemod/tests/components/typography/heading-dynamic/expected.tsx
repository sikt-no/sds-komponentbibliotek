import { useId, createElement } from "react";
import { Heading1, Heading2 } from "@sikt/sd3-design-system";

export const Title = ({ headingLevel, headingText, tabIndex }: Props) => {
  const id = useId();
  return (
    <>
      <Heading1 asChild variant="application" id={id} tabIndex={tabIndex}>{createElement(`h${headingLevel}`, null, <>
        {headingText}
      </>)}</Heading1>
      <Heading1 asChild variant="editorial" size="sm">{createElement(`h${props.level}`, null, <>
        Text <b>bold</b>
      </>)}</Heading1>
      <Heading2 variant="editorial">Static</Heading2>
    </>
  );
};
