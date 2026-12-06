import { useLoaderData } from 'react-router-dom'
import { paths } from '../../app/router/paths'
import { Breadcrumb, ButtonLink, Container, EmptyState, ErrorState, PageHeader } from '../../components/ui/primitives'
import type { Customer } from '../../domain/types/studio'

export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return <Container className="store-page">
    <Breadcrumb previous={{ to: paths.home, label: 'Home' }} current={title} />
    <PageHeader title={title} description={description} />
    <ButtonLink className="button-outline" to={paths.home}>Return to storefront</ButtonLink>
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
