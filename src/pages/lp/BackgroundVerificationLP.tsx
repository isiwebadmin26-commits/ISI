import { ServiceLandingTemplate } from '@/components/lp/ServiceLandingTemplate';
import { SERVICE_LANDING_PAGES } from '@/components/lp/landingPagesData';

const BackgroundVerificationLP = () => (
  <ServiceLandingTemplate config={SERVICE_LANDING_PAGES['background-verification-investigation']} />
);

export default BackgroundVerificationLP;
