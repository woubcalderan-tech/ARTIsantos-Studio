import { Fragment } from 'react'
import { useOutletContext } from 'react-router-dom'
import { homepageSections, publishedHomepage, type HomepageRevision } from './registry'

export function Homepage({ revision = publishedHomepage }: { revision?: HomepageRevision }) {
  const sections = revision.sections.flatMap(({ id, visible }) => {
    const entry = homepageSections.find((section) => section.id === id)
    return visible && entry?.scope === 'page' ? [entry] : []
  })
  const render = (section: typeof sections[number]) =>
    <Fragment key={section.id}>{section.render(revision.content)}</Fragment>

  return <>
    {sections.filter((section) => !('closing' in section)).map(render)}
    <div className="home-closing">{sections.filter((section) => 'closing' in section).map(render)}</div>
  </>
}


export function HomepageRoute() {
  return <Homepage revision={useOutletContext<HomepageRevision | undefined>()} />
}
