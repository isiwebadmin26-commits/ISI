import { ServiceLandingTemplate } from '@/components/lp/ServiceLandingTemplate';
import { SERVICE_LANDING_PAGES } from '@/components/lp/landingPagesData';

const FacilityManagementLP = () => (
  <ServiceLandingTemplate config={SERVICE_LANDING_PAGES['facility-management']} />
);

export default FacilityManagementLP;
