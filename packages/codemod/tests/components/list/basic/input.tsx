import {
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
  ListItem,
  OrderedList,
  UnorderedList as UL,
} from "@sikt/sds-list";
import "@sikt/sds-list/dist/index.css";

export const A = ({ ordered }: { ordered: boolean }) => {
  const Tag = ordered ? OrderedList : UL;
  return (
    <>
      <UL className="x">
        <ListItem>One</ListItem>
      </UL>
      <OrderedList start={3}>
        <ListItem>One</ListItem>
      </OrderedList>
      <DescriptionList>
        <DescriptionTerm>Term</DescriptionTerm>
        <DescriptionDetails>Details</DescriptionDetails>
      </DescriptionList>
      <Tag />
    </>
  );
};
