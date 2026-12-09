import {
  SortAscendingIcon,
  SortContentIcon,
  SortDescendingIcon,
} from "@sikt/sds-icons";
import { type ComponentType, useMemo, useState } from "react";
import preview from "../../../../../apps/storybook/.storybook/preview";
import { Button } from "../../Button";
import { Checkbox } from "../../Checkbox";
import { Table, type TableProps } from "../index";

type StoryArgs = TableProps & {
  captionText?: string;
};

const contacts = [
  {
    navn: "Anna Jensen",
    tlf: "99 86 75 43",
    epost: "Design@creativesolutions.com",
  },
  {
    navn: "Lars Hansen",
    tlf: "99 86 75 43",
    epost: "info@pixelperfectdesigns.com",
  },
  {
    navn: "Sophie Lund",
    tlf: "99 86 75 43",
    epost: "support@layoutmasters.com",
  },
  {
    navn: "Magnus Eriksen",
    tlf: "99 86 75 43",
    epost: "hello@productinnovators.com",
  },
  {
    navn: "Ingrid Sæther",
    tlf: "99 86 75 43",
    epost: "feedback@userexperiencehub.com",
  },
];

const cities = [
  { by: "Oslo", fylke: "Oslo" },
  { by: "Bergen", fylke: "Vestland" },
  { by: "Stavanger", fylke: "Rogaland" },
  { by: "Trondheim", fylke: "Trøndelag" },
  { by: "Kristiansand", fylke: "Agder" },
];

const groceries = [
  { navn: "Brød", pris: 110, moms: "25%", antall: 2 },
  { navn: "Melk", pris: 25, moms: "25%", antall: 5 },
  { navn: "Ost", pris: 17, moms: "25%", antall: 3 },
  { navn: "Agurk", pris: 20, moms: "25%", antall: 8 },
  { navn: "Egg", pris: 31, moms: "25%", antall: 2 },
];

const meta = preview.type<{ args: StoryArgs }>().meta({
  title: "SD3/Table",
  component: Table as ComponentType<StoryArgs>,
  parameters: {
    docs: {
      description: {
        component:
          "Static data table composed from `Table`, `Table.Caption`, `Table.Header`, and `Table.Cell`. Consumers write the `<thead>`, `<tbody>`, and `<tr>` structure directly.",
      },
    },
  },
  argTypes: {
    captionText: {
      name: "Caption",
      control: { type: "text" },
      table: { category: "Composition" },
    },
  },
});

export const Default = meta.story({
  args: {
    captionText: "Kontakter",
  },
  render: ({ captionText, ...args }) => (
    <Table {...args}>
      <Table.Caption>{captionText}</Table.Caption>
      <thead>
        <tr>
          <Table.Header>Navn</Table.Header>
          <Table.Header>Telefonnummer</Table.Header>
          <Table.Header>E-post</Table.Header>
        </tr>
      </thead>
      <tbody>
        {contacts.map((row) => (
          <tr key={row.navn}>
            <Table.Cell>{row.navn}</Table.Cell>
            <Table.Cell>{row.tlf}</Table.Cell>
            <Table.Cell>{row.epost}</Table.Cell>
          </tr>
        ))}
      </tbody>
    </Table>
  ),
});

export const CaptionUnderTable = meta.story({
  args: {
    captionText: "Kontakter per 3. desember 2026. Kilde: internt register.",
  },
  render: ({ captionText, ...args }) => (
    <Table {...args}>
      <Table.Caption variant="under-table">{captionText}</Table.Caption>
      <thead>
        <tr>
          <Table.Header>Navn</Table.Header>
          <Table.Header>Telefonnummer</Table.Header>
          <Table.Header>E-post</Table.Header>
        </tr>
      </thead>
      <tbody>
        {contacts.map((row) => (
          <tr key={row.navn}>
            <Table.Cell>{row.navn}</Table.Cell>
            <Table.Cell>{row.tlf}</Table.Cell>
            <Table.Cell>{row.epost}</Table.Cell>
          </tr>
        ))}
      </tbody>
    </Table>
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`variant="under-table"` places the caption below the data in a small, centered footnote style.',
      },
    },
  },
});

export const CaptionHidden = meta.story({
  args: {
    captionText: "Kontakter",
  },
  render: ({ captionText, ...args }) => (
    <Table {...args}>
      <Table.Caption variant="hidden">{captionText}</Table.Caption>
      <thead>
        <tr>
          <Table.Header>Navn</Table.Header>
          <Table.Header>Telefonnummer</Table.Header>
          <Table.Header>E-post</Table.Header>
        </tr>
      </thead>
      <tbody>
        {contacts.map((row) => (
          <tr key={row.navn}>
            <Table.Cell>{row.navn}</Table.Cell>
            <Table.Cell>{row.tlf}</Table.Cell>
            <Table.Cell>{row.epost}</Table.Cell>
          </tr>
        ))}
      </tbody>
    </Table>
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`variant="hidden"` keeps the caption as the table\'s accessible name but removes it from the layout.',
      },
    },
  },
});

export const RowHeadings = meta.story({
  args: {
    captionText: "Kontakter",
  },
  render: ({ captionText, ...args }) => (
    <Table {...args}>
      <Table.Caption>{captionText}</Table.Caption>
      <thead>
        <tr>
          <Table.Header>Navn</Table.Header>
          <Table.Header>Telefonnummer</Table.Header>
          <Table.Header>E-post</Table.Header>
        </tr>
      </thead>
      <tbody>
        {contacts.map((row) => (
          <tr key={row.navn}>
            <Table.Header scope="row">{row.navn}</Table.Header>
            <Table.Cell>{row.tlf}</Table.Cell>
            <Table.Cell>{row.epost}</Table.Cell>
          </tr>
        ))}
      </tbody>
    </Table>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The first cell of each body row is a `Table.Header` with `scope="row"` so screen readers announce it alongside the column header.',
      },
    },
  },
});

export const KeyValue = meta.story({
  args: {
    captionText: "Kontaktdetaljer",
  },
  render: ({ captionText, ...args }) => (
    <Table {...args}>
      <Table.Caption>{captionText}</Table.Caption>
      <tbody>
        <tr>
          <Table.Header scope="row">Navn</Table.Header>
          <Table.Cell>Per Andersen</Table.Cell>
        </tr>
        <tr>
          <Table.Header scope="row">E-post</Table.Header>
          <Table.Cell>per.andersen@gmail.com</Table.Cell>
        </tr>
        <tr>
          <Table.Header scope="row">Telefonnummer</Table.Header>
          <Table.Cell>99 86 75 43</Table.Cell>
        </tr>
      </tbody>
    </Table>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Two-column key/value layout. The whole table body uses `scope="row"` headings in the first column and standard cells in the second.',
      },
    },
  },
});

type SortColumn = "navn" | "antall";
type SortDirection = "ascending" | "descending";

export const Sortable = meta.story({
  args: {
    striped: true,
    captionText: "Handleliste (sorterbar)",
  },
  render: function SortableStory({ captionText, ...args }) {
    const [sortBy, setSortBy] = useState<SortColumn>("navn");
    const [direction, setDirection] = useState<SortDirection>("ascending");

    const sortedRows = useMemo(() => {
      const factor = direction === "ascending" ? 1 : -1;
      return [...groceries].sort((a, b) => {
        if (sortBy === "navn")
          return a.navn.localeCompare(b.navn, "nb") * factor;
        return (a.antall - b.antall) * factor;
      });
    }, [sortBy, direction]);

    const toggle = (column: SortColumn) => {
      if (sortBy === column) {
        setDirection((d) => (d === "ascending" ? "descending" : "ascending"));
      } else {
        setSortBy(column);
        setDirection("ascending");
      }
    };

    const sortIconFor = (column: SortColumn) => {
      const active = sortBy === column;
      const Icon = !active
        ? SortContentIcon
        : direction === "descending"
          ? SortDescendingIcon
          : SortAscendingIcon;
      const nextDirection: SortDirection =
        active && direction === "ascending" ? "descending" : "ascending";
      const labelNext = nextDirection === "ascending" ? "stigende" : "synkende";
      return (
        <Button
          variant="tertiary"
          size="small"
          aria-label={`Sorter etter ${column}, ${labelNext}`}
          onClick={() => {
            toggle(column);
          }}
        >
          <Button.Icon>
            <Icon />
          </Button.Icon>
        </Button>
      );
    };

    return (
      <Table {...args}>
        <Table.Caption>{captionText}</Table.Caption>
        <thead>
          <tr>
            <Table.Header aria-sort={sortBy === "navn" ? direction : undefined}>
              Navn
              <Table.HeaderIcon>{sortIconFor("navn")}</Table.HeaderIcon>
            </Table.Header>
            <Table.Header align="right">Pris i kroner</Table.Header>
            <Table.Header align="right">Moms</Table.Header>
            <Table.Header
              align="right"
              aria-sort={sortBy === "antall" ? direction : undefined}
            >
              Antall
              <Table.HeaderIcon>{sortIconFor("antall")}</Table.HeaderIcon>
            </Table.Header>
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((row) => (
            <tr key={row.navn}>
              <Table.Cell>{row.navn}</Table.Cell>
              <Table.Cell align="right">{row.pris}</Table.Cell>
              <Table.Cell align="right">{row.moms}</Table.Cell>
              <Table.Cell align="right">{row.antall}</Table.Cell>
            </tr>
          ))}
        </tbody>
      </Table>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "Clicking a column's sort button toggles its direction and updates `aria-sort` on the active `<th>`. Row ordering is the consumer's responsibility.",
      },
    },
  },
});

export const CheckboxColumn = meta.story({
  args: {
    captionText: "Byer",
  },
  render: ({ captionText, ...args }) => (
    <Table {...args}>
      <Table.Caption>{captionText}</Table.Caption>
      <thead>
        <tr>
          <Table.Header style={{ width: 1 }}>
            <span className="sd3-visually-hidden">Velg rad</span>
          </Table.Header>
          <Table.Header>By</Table.Header>
          <Table.Header>Fylke</Table.Header>
        </tr>
      </thead>
      <tbody>
        {cities.map((row) => (
          <tr key={row.by}>
            <Table.Cell>
              <Checkbox
                defaultChecked={row.by === "Stavanger"}
                onChange={() => undefined}
              >
                <span className="sd3-visually-hidden">Velg {row.by}</span>
              </Checkbox>
            </Table.Cell>
            <Table.Cell>{row.by}</Table.Cell>
            <Table.Cell>{row.fylke}</Table.Cell>
          </tr>
        ))}
      </tbody>
    </Table>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Selection column uses `<Checkbox>` with a visually-hidden label.",
      },
    },
  },
});

export const SecondaryCellText = meta.story({
  args: {
    captionText: "Kontakter",
  },
  render: ({ captionText, ...args }) => (
    <Table {...args}>
      <Table.Caption>{captionText}</Table.Caption>
      <thead>
        <tr>
          <Table.Header>Navn</Table.Header>
          <Table.Header>Telefonnummer</Table.Header>
        </tr>
      </thead>
      <tbody>
        {contacts.map((row) => (
          <tr key={row.navn}>
            <Table.Cell>
              <Table.CellLabel>{row.navn}</Table.CellLabel>
              <Table.CellText>{row.epost}</Table.CellText>
            </Table.Cell>
            <Table.Cell>{row.tlf}</Table.Cell>
          </tr>
        ))}
      </tbody>
    </Table>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`Table.CellLabel` and `Table.CellText` stack a primary line above a secondary line inside a single cell.",
      },
    },
  },
});

export const NumericColumns = meta.story({
  args: {
    captionText: "Handleliste",
  },
  render: ({ captionText, ...args }) => (
    <Table {...args}>
      <Table.Caption>{captionText}</Table.Caption>
      <thead>
        <tr>
          <Table.Header>Navn</Table.Header>
          <Table.Header align="right">Pris i kroner</Table.Header>
          <Table.Header align="right">Moms</Table.Header>
          <Table.Header align="right">Antall</Table.Header>
        </tr>
      </thead>
      <tbody>
        {groceries.map((row) => (
          <tr key={row.navn}>
            <Table.Cell>{row.navn}</Table.Cell>
            <Table.Cell align="right">{row.pris}</Table.Cell>
            <Table.Cell align="right">{row.moms}</Table.Cell>
            <Table.Cell align="right">{row.antall}</Table.Cell>
          </tr>
        ))}
      </tbody>
    </Table>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Numeric columns right-align so digit places line up down the column.",
      },
    },
  },
});
