import type { ReactNode } from 'react'

type ReportFigureProps = {
  src: string
  alt: string
  caption: ReactNode
}

export function ReportFigure({ src, alt, caption }: ReportFigureProps) {
  return <figure className="report-figure">
    <img src={src} alt={alt} loading="lazy"/>
    <figcaption>{caption}</figcaption>
  </figure>
}

export function ReportComparison({ label, columns, rows }: {
  label: string
  columns: readonly [string, string, string]
  rows: readonly { name: string; change: string; tradeoff: string }[]
}) {
  return <table className="report-comparison" aria-label={label}>
    <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
    <tbody>{rows.map(({ name, change, tradeoff }) => <tr key={name}>
      <th scope="row">{name}</th>
      <td>{change}</td>
      <td>{tradeoff}</td>
    </tr>)}</tbody>
  </table>
}
