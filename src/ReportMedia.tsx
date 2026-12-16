import type { ReactNode } from 'react'

type ReportFigureProps = {
  src: string
  alt: string
  caption: ReactNode
  wide?: boolean
}

export function ReportFigure({ src, alt, caption, wide }: ReportFigureProps) {
  return <figure className={wide ? 'report-figure report-figure-wide' : 'report-figure'}>
    <img src={src} alt={alt} loading="lazy"/>
    <figcaption>{caption}</figcaption>
  </figure>
}

export function ReportComparison({ label, columns, rows }: {
  label: string
  columns: readonly [string, string, string, string]
  rows: readonly { name: string; change: string; pros: string; cons: string }[]
}) {
  return <table className="report-comparison" aria-label={label}>
    <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
    <tbody>{rows.map(({ name, change, pros, cons }) => <tr key={name}>
      <th scope="row">{name}</th>
      <td>{change}</td>
      <td>{pros}</td>
      <td>{cons}</td>
    </tr>)}</tbody>
  </table>
}
