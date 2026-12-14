/**
 * Static data used by the enquiry form (EnquiryForm.tsx). Everything else on
 * the page comes from the mock content API: public/api/site.json.
 *
 * `enquiryInterests` must stay identical to INTERESTS in
 * public/enquiry-validate.php, or the server files the enquiry as "Not sure yet".
 */
export const company = {
  name: 'Trove P&P',
  emails: ['reachus@trovepp.in'],
  phone: { display: '+91 93635 64610', tel: '+919363564610' },
};

export const enquiryInterests = [
  'Scale Up - Sales',
  'Build Retail',
  'Strategy & Business Transformation',
  'Operations & Process Excellence',
  'People & Organisation Development',
  'Finance & Financial Operations',
  'Business Intelligence & Analytics',
  'Not sure yet',
];
