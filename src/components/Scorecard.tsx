import "src/css/scorecard.css";

import { createStore, persist } from "@adamjanicki/store";
import {
  Alert,
  Box,
  Icon,
  IconButton,
  Select,
  ui,
  useMediaQuery,
} from "@adamjanicki/ui";
import { award, minus, plus } from "@adamjanicki/ui/icons";

const MIN_PLAYERS = 2;
const MAX_PLAYERS = 5;

const BASE_GROUPS = [
  {
    label: "Amount on cards",
    rows: ["Birds", "Bonus cards", "End-of-round goals"],
  },
  { label: "1 point each", rows: ["Eggs", "Food on cards", "Tucked cards"] },
] as const;

const HUMMINGBIRD = "Hummingbird track";

const EXTRA_ROWS = {
  "Base game": [],
  Oceania: ["Nectar"],
  Americas: [HUMMINGBIRD],
  "Oceania + Americas": ["Nectar", HUMMINGBIRD],
} as const;

type Ruleset = keyof typeof EXTRA_ROWS;
type Category =
  | (typeof BASE_GROUPS)[number]["rows"][number]
  | (typeof EXTRA_ROWS)[Ruleset][number];
type Player = {
  name: string;
  scores: Partial<Record<Category, string>>;
};

const useRuleset = createStore<Ruleset>({
  init: "Oceania",
  plugins: [persist({ key: "wingspan.ruleset", storage: "local" })],
});
const usePlayerCount = createStore({
  init: 4,
  plugins: [persist({ key: "wingspan.playerCount", storage: "local" })],
});
const usePlayers = createStore<Player[]>({
  init: Array.from({ length: MAX_PLAYERS }, () => ({ name: "", scores: {} })),
  plugins: [persist({ key: "wingspan.players", storage: "local" })],
});

export default function Scorecard() {
  const compact = useMediaQuery({ query: "(max-width: 640px)" });
  const labelColumns = compact ? 1 : 2;
  const inputVfx = {
    width: "full",
    paddingX: "none",
    paddingY: "m",
    border: false,
    backgroundColor: "transparent",
    color: "inherit",
    textAlign: "center",
    fontSize: compact ? "default" : "m",
    hover: "shade",
  } as const;

  const [ruleset, setRuleset] = useRuleset();
  const [playerCount, setPlayerCount] = usePlayerCount();
  const [allPlayers, setAllPlayers] = usePlayers();
  const players = allPlayers.slice(0, playerCount);
  const extraRows = EXTRA_ROWS[ruleset];
  const groups = extraRows.length
    ? [...BASE_GROUPS, { label: "Total", rows: extraRows }]
    : BASE_GROUPS;
  const categories = groups.flatMap(({ rows }) => rows);
  const complete = categories.every((row) =>
    players.some(({ scores }) => scores[row] && scores[row] !== "-")
  );
  const totals = players.map(({ scores }) =>
    categories.reduce((total, row) => total + (Number(scores[row]) || 0), 0)
  );
  function updatePlayer(index: number, changes: Partial<Player>) {
    setAllPlayers((prev) =>
      prev.map((player, i) =>
        i === index ? { ...player, ...changes } : player
      )
    );
  }

  return (
    <Box className="scorecard" vfx={{ marginX: "auto", paddingY: "xxl" }}>
      <ui.h1
        vfx={{
          fontSize: compact ? "xl" : "xxl",
          fontWeight: 5,
          marginTop: "none",
          marginBottom: "l",
          textAlign: "center",
        }}
      >
        Wingspan Scorecard
      </ui.h1>
      <Box
        vfx={{
          axis: "x",
          align: "center",
          justify: "center",
          gap: "s",
          marginBottom: "m",
        }}
      >
        <ui.label htmlFor="ruleset" vfx={{ fontWeight: 5 }}>
          Scoring
        </ui.label>
        <Select
          selectProps={{ id: "ruleset" }}
          options={Object.keys(EXTRA_ROWS) as Ruleset[]}
          value={ruleset}
          onSelect={setRuleset}
        />
      </Box>
      <Box
        className="scoresheet"
        vfx={{
          padding: compact ? "s" : "m",
          radius: "rounded",
          shadow: "subtle",
        }}
      >
        <ui.table
          vfx={{
            width: "full",
            textAlign: "center",
            fontSize: compact ? "s" : "default",
          }}
          aria-label="Wingspan scores"
        >
          <ui.colgroup>
            {!compact && <ui.col className="group" />}
            <ui.col className="category" />
            <ui.col span={players.length} />
          </ui.colgroup>
          <ui.thead
            vfx={{
              borderBottom: true,
              borderWidth: "s",
              borderColor: "primary",
            }}
          >
            <ui.tr>
              <ui.th colSpan={labelColumns}>
                <Box vfx={{ axis: "x", align: "center", justify: "center" }}>
                  <IconButton
                    icon={minus}
                    aria-label="Remove player"
                    disabled={playerCount === MIN_PLAYERS}
                    onClick={() => setPlayerCount(playerCount - 1)}
                    vfx={{ padding: "s" }}
                  />
                  <ui.span aria-live="polite">
                    {playerCount} {compact ? null : "players"}
                  </ui.span>
                  <IconButton
                    icon={plus}
                    aria-label="Add player"
                    disabled={playerCount === MAX_PLAYERS}
                    onClick={() => setPlayerCount(playerCount + 1)}
                    vfx={{ padding: "s" }}
                  />
                </Box>
              </ui.th>
              {players.map(({ name }, i) => (
                <ui.th
                  key={i}
                  scope="col"
                  vfx={{ borderLeft: true, padding: "none" }}
                >
                  <ui.input
                    aria-label={`Player ${i + 1} name`}
                    placeholder={`P${i + 1}`}
                    value={name}
                    onChange={(event) =>
                      updatePlayer(i, {
                        name: event.target.value
                          .replace(/[^a-z0-9]/gi, "")
                          .toUpperCase(),
                      })
                    }
                    vfx={{ ...inputVfx, fontWeight: 6 }}
                  />
                </ui.th>
              ))}
            </ui.tr>
          </ui.thead>
          {groups.map(({ label, rows }) => (
            <ui.tbody key={label}>
              {rows.map((row, index) => (
                <ui.tr key={row} vfx={{ borderBottom: true }}>
                  {!compact && index === 0 && (
                    <ui.th
                      vfx={{
                        borderRight: true,
                        fontSize: "xs",
                        padding: "none",
                      }}
                      scope="rowgroup"
                      rowSpan={rows.length}
                    >
                      <ui.span className="group-label">{label}</ui.span>
                    </ui.th>
                  )}
                  <ui.th
                    scope="row"
                    vfx={{
                      textAlign: "left",
                      fontWeight: 5,
                      paddingX: compact ? "xs" : "s",
                    }}
                  >
                    {row}
                  </ui.th>
                  {players.map(({ name, scores }, i) => (
                    <ui.td key={i} vfx={{ borderLeft: true, padding: "none" }}>
                      <ui.input
                        vfx={inputVfx}
                        aria-label={`${name || `Player ${i + 1}`} – ${row}`}
                        inputMode={row === HUMMINGBIRD ? "text" : "numeric"}
                        value={scores[row] ?? ""}
                        onChange={(event) => {
                          const value = event.target.value;
                          const pattern =
                            row === HUMMINGBIRD ? /^-?\d*$/ : /^\d*$/;
                          if (pattern.test(value)) {
                            updatePlayer(i, {
                              scores: { ...scores, [row]: value },
                            });
                          }
                        }}
                      />
                    </ui.td>
                  ))}
                </ui.tr>
              ))}
            </ui.tbody>
          ))}
          <ui.tfoot vfx={{ fontSize: compact ? "default" : "m" }}>
            <ui.tr>
              <ui.th colSpan={labelColumns} scope="row">
                Total
              </ui.th>
              {totals.map((total, i) => (
                <ui.td
                  key={i}
                  vfx={{ borderLeft: true, fontWeight: 7, paddingY: "m" }}
                >
                  {total}
                </ui.td>
              ))}
            </ui.tr>
          </ui.tfoot>
        </ui.table>
      </Box>
      <Box role="status">
        {complete && <Winner players={players} totals={totals} />}
      </Box>
    </Box>
  );
}

type WinnerProps = {
  players: Player[];
  totals: number[];
};

function Winner({ players, totals }: WinnerProps) {
  const highScore = Math.max(...totals);
  const winners = players
    .map(({ name }, i) => name || `P${i + 1}`)
    .filter((_, i) => totals[i] === highScore);

  return (
    <Alert
      type="success"
      vfx={{
        axis: "x",
        align: "center",
        justify: "center",
        gap: "s",
        marginTop: "m",
        fontSize: "m",
        fontWeight: 6,
        textAlign: "center",
      }}
    >
      <Icon icon={award} size="m" aria-hidden />
      <ui.span>
        {new Intl.ListFormat("en").format(winners)}{" "}
        {winners.length === 1 ? "wins" : "tie for first"} with {highScore}{" "}
        {highScore === 1 ? "point" : "points"}!
      </ui.span>
    </Alert>
  );
}
