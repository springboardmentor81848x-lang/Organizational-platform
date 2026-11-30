import { Link } from 'react-router-dom'
import { EmptyState } from '../components/ui'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md p-8">
      <EmptyState title="That page does not exist" text="Check the address, or go back to your dashboard." action={<Link className="btn-primary" to="/dashboard">Go to dashboard</Link>} />
    </div>
  )
}
