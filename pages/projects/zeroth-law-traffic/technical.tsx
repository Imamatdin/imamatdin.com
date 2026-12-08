import type { GetStaticProps } from 'next';
import ProjectDetailPage from '../[slug]';
import { getProjectBySlug } from '../../../lib/projects';

export const getStaticProps: GetStaticProps = async () => {
  const project = getProjectBySlug('zeroth-law-traffic');
  return project ? { props: { project } } : { notFound: true };
};

export default ProjectDetailPage;
