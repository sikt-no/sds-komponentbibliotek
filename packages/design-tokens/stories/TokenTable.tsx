/* istanbul ignore file */
interface TokenLeaf {
  $value: unknown;
  path: string[];
  $extensions?: { modes?: Record<string, { $value?: { hex?: string } }> };
}
type TokenTree = TokenLeaf | { [key: string]: TokenTree };

function isLeaf(tree: TokenTree): tree is TokenLeaf {
  return typeof tree === "object" && "$value" in tree;
}

function flattenTokens(
  tree: TokenTree,
  name: string[] = [],
): { name: string; value: unknown; darkValue: unknown; cssVar: string }[] {
  if (isLeaf(tree)) {
    return [
      {
        name:
          name.length > 0 ? name.join("-") : tree.path[tree.path.length - 1],
        value: tree.$value,
        // CSS dark values come from the sikt-dark mode; tokens without modes are the same in both.
        darkValue:
          tree.$extensions?.modes?.["sikt-dark"]?.$value?.hex?.toLowerCase() ??
          tree.$value,
        cssVar: `--sd3-${tree.path.join("-")}`,
      },
    ];
  }
  return Object.entries(tree).flatMap(([key, value]) =>
    flattenTokens(value, [...name, key]),
  );
}

export function ValueTable({ category }: { category: TokenTree }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Value</th>
          <th>Token</th>
        </tr>
      </thead>
      <tbody>
        {flattenTokens(category).map((token) => (
          <tr key={token.cssVar}>
            <td>{token.name}</td>
            <td>{String(token.value)}</td>
            <td>
              <code>{token.cssVar}</code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Tokens use light-dark(), so color-scheme on the swatch picks the mode.
function Swatch({
  cssVar,
  scheme,
  value,
}: {
  cssVar: string;
  scheme: "light" | "dark";
  value: unknown;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 4,
      }}
    >
      <div
        style={{
          colorScheme: scheme,
          width: 32,
          height: 32,
          borderRadius: 4,
          border: "1px solid var(--sd3-color-border-subtle, #ccc)",
          background: `var(${cssVar})`,
        }}
      />
      <code>{String(value)}</code>
    </div>
  );
}

export function ColorTable({ category }: { category: TokenTree }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Light</th>
          <th>Dark</th>
          <th>Token</th>
        </tr>
      </thead>
      <tbody>
        {flattenTokens(category).map((token) => (
          <tr key={token.cssVar}>
            <td>{token.name}</td>
            <td>
              <Swatch
                cssVar={token.cssVar}
                scheme="light"
                value={token.value}
              />
            </td>
            <td>
              <Swatch
                cssVar={token.cssVar}
                scheme="dark"
                value={token.darkValue}
              />
            </td>
            <td>
              <code>{token.cssVar}</code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
