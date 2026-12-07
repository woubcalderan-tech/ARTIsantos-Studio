import { useLoaderData, useSearchParams } from 'react-router-dom'
import { paths } from '../../app/router/paths'
import { Breadcrumb, ButtonLink, Container, EmptyState, ErrorState, PageHeader } from '../../components/ui/primitives'
import { workshops } from '../../data/fixtures/workshops'
import type { Customer } from '../../domain/types/studio'

export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return <Container className="store-page">
    <Breadcrumb previous={{ to: paths.home, label: 'Home' }} current={title} />
    <PageHeader title={title} description={description} />
    <ButtonLink className="button-outline" to={paths.home}>Return to storefront</ButtonLink>
  </Container>
}

export function StudioPage() {
  const [params] = useSearchParams()
  const workshop = workshops.find(({ id }) => id === params.get('workshop'))
  return <PlaceholderPage title={workshop?.title ?? 'The Studio'}
    description={workshop?.description ?? 'The studio story and creative process will be shared here.'} />
}

export function InquiryPage() {
  const [params] = useSearchParams()
  if (params.get('subject') !== 'bespoke-commissions') {
    return <PlaceholderPage title="Artwork inquiries" description="A private inquiry form for selected artwork is planned." />
  }
  return <Container className="store-page">
    <Breadcrumb previous={{ to: paths.home, label: 'Home' }} current="Artwork inquiries" />
    <PageHeader title="Bespoke Commissions" description="The commission inquiry form is planned. Visit the studio contact page for contact information as it becomes available." />
    <ButtonLink to={paths.contact}>Studio contact</ButtonLink>
  </Container>
}

export function StoreNotFound() {
  return <Container className="store-page"><ErrorState title="Page not found">
    <p>The page or sample artwork you’re looking for is unavailable.</p><ButtonLink to={paths.home}>Return to storefront</ButtonLink>
  </ErrorState></Container>
}

export function StoreError() {
  return <Container className="store-page"><ErrorState title="This page couldn’t load">
    <p>Return to the storefront to continue browsing.</p><ButtonLink to={paths.home}>Return to storefront</ButtonLink>
  </ErrorState></Container>
}

export function CustomerAccess({ title }: { title: string }) {
  const customer = useLoaderData<Customer | null>()
  if (customer) return <PlaceholderPage title={title} description="Customer tools are planned for a later milestone." />
  return <Container className="store-page">
    <Breadcrumb previous={{ to: paths.home, label: 'Home' }} current={title} /><PageHeader title={title} />
    <EmptyState title="Customer access unavailable"><p>Customer sign-in, favorites and order history are planned for a later milestone.</p>
      <ButtonLink className="button-outline" to={paths.login}>View sign-in preview</ButtonLink></EmptyState>
  </Container>
}
