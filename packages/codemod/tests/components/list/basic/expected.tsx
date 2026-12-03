import { List } from "@sikt/sd3-design-system";

export const A = ({ ordered }: { ordered: boolean }) => {
  const Tag = ordered ? List.Ordered : List.Unordered;
  return (
    <>
      <List.Unordered className="x">
        <List.Item>One</List.Item>
      </List.Unordered>
      <List.Ordered start={3}>
        <List.Item>One</List.Item>
      </List.Ordered>
      <List.Description>
        <List.Term>Term</List.Term>
        <List.Details>Details</List.Details>
      </List.Description>
      <Tag />
    </>
  );
};
