import { Link } from 'react-router-dom'
import { paths } from '../../app/router/paths'

export function BrandLogo() {
  return <Link className="brand-logo" to={paths.home}>ARTIsantos Studio</Link>
}
