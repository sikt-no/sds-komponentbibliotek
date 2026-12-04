import { useId } from "react";
import { Heading } from "@sikt/sds-core";

export const Title = ({ headingLevel, headingText, tabIndex }: Props) => {
  const id = useId();
  return (
    <>
      <Heading level={headingLevel} variant="application" id={id} tabIndex={tabIndex}>
        {headingText}
      </Heading>
      <Heading level={props.level} size="s">
        Text <b>bold</b>
      </Heading>
      <Heading level="2">Static</Heading>
    </>
  );
};
