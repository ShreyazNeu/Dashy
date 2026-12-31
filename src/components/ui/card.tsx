import type { ComponentProps } from 'react'

export function Card({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card" className={('rounded-2xl border bg-card p-6 '+(className??'')).trim()} {...props} />
}
