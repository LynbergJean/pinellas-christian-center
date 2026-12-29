/** The hole in one 100 x 100 block: a cross with rounded inside corners. */
const HOLE = "M42 8h16a34 34 0 0 0 34 34v16a34 34 0 0 0-34 34h-16a34 34 0 0 0-34-34v-16a34 34 0 0 0 34-34z";

/** The same hole, moved to a block's place in the wall. */
const holeAt = (col: number, row: number) => HOLE.replace("M42 8", `M${col * 100 + 42} ${row * 100 + 8}`);

// Hand-painted blocks are never quite the same color.
const PAINT = ["", "white", "black", "", "white", "", "black"];

type Props = {
  cols: number;
  rows: number;
  /** Lights up a cross, with its upright in this column. The first column is 0. Needs 6 rows. */
  crossAt?: number;
  className?: string;
};

/**
 * A wall of pierced concrete blocks, common on homes and churches in both Haiti
 * and Florida, with the Gulf behind it. It's drawn in the colors from
 * globals.css. It's decoration, so screen readers skip it.
 */
export function BlockWall({ cols, rows, crossAt, className }: Props) {
  const width = cols * 100;
  const height = rows * 100;
  const blocks = Array.from({ length: cols * rows }, (_, i) => ({ col: i % cols, row: Math.floor(i / cols) }));
  const holes = blocks.map(({ col, row }) => holeAt(col, row)).join("");

  const lit = blocks.filter(
    ({ col, row }) =>
      crossAt !== undefined &&
      ((col === crossAt && row >= 1 && row < rows - 1) || (row === 2 && Math.abs(col - crossAt) === 1)),
  );

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMinYMid slice"
      aria-hidden="true"
      className={className}
    >
      {/* What you see through the holes: sky, then sea. */}
      <path fill="#bfe6ee" d={`M0 0h${width}v${height}h-${width}z`} />
      <path fill="#2c9fb0" d={`M0 ${height * 0.62}h${width}v${height}h-${width}z`} />
      <path fill="#1c8496" d={`M0 ${height * 0.8}h${width}v${height}h-${width}z`} />
      {/* The thickness of the blocks. The sun is up and to the left, so the inside edges there are in shade. */}
      <path
        fill="var(--color-guava-deep)"
        fillRule="evenodd"
        transform="translate(9 11)"
        d={`M-20 -20h${width + 20}v${height + 20}h-${width + 20}z${holes}`}
      />
      {/* The painted front. */}
      <path fill="var(--color-guava)" fillRule="evenodd" d={`M0 0h${width}v${height}h-${width}z${holes}`} />
      {blocks.map(({ col, row }) => {
        const tint = PAINT[(col * 3 + row * 5) % PAINT.length];
        return (
          tint && (
            <path
              key={`${col} ${row}`}
              fill={tint}
              fillOpacity={tint === "white" ? 0.09 : 0.045}
              fillRule="evenodd"
              d={`M${col * 100} ${row * 100}h100v100h-100z${holeAt(col, row)}`}
            />
          )
        );
      })}
      {/* The cross: the same blocks, with the sun coming through. */}
      <g className="wall-light">
        {lit.map(({ col, row }) => {
          const square = `M${col * 100} ${row * 100}h100v100h-100z`;
          return (
            <g key={`${col} ${row}`}>
              <path fill="#fffbea" d={square} />
              <path fill="var(--color-sun)" fillRule="evenodd" d={square + holeAt(col, row)} />
            </g>
          );
        })}
      </g>
      {/* The joints between blocks. */}
      <path
        stroke="var(--color-guava-deep)"
        strokeOpacity="0.45"
        strokeWidth="2"
        d={
          Array.from({ length: cols - 1 }, (_, i) => `M${(i + 1) * 100} 0v${height}`).join("") +
          Array.from({ length: rows - 1 }, (_, i) => `M0 ${(i + 1) * 100}h${width}`).join("")
        }
      />
    </svg>
  );
}
