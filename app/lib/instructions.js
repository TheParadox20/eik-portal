const degree = 'Hold a degree in Environmental Studies, Natural Resources or a related field.';
const individualDocuments = {
    degree: 'Academic degree certificate (bachelor’s, master’s or doctorate)',
    cv: 'Résumé / CV',
    professional: 'Professional qualifications or certifications, where applicable',
};
const firm = {
    registration: 5000, annual: 7500,
    qualifications: [
        'Practice environmental management activities and hold a practicing certificate.',
        'Firms with more than 50% Kenyan citizen shareholding qualify for recognition as local environmental firms.',
    ],
    documents: {
        incorporation: 'Business name registration or certificate of incorporation',
        partner_certificates: 'Practicing certificates for every partner, each of whom must be an environmental professional',
        partner_profiles: 'Profile of every partner',
    },
};
export const memberships = {
    Associate: {registration: 1500, annual: 3000, qualifications: [degree], documents: individualDocuments},
    Lead: {registration: 2000, annual: 5000, qualifications: [degree,
        'Relevant professional experience of at least eight years with a bachelor’s degree, three with a master’s, or two with a doctorate.'],
        documents: individualDocuments},
    Firm: firm,
};
export const SIGNUP_FEE = 'Registration and annual fee';
export const signupFee = terms => terms.registration + terms.annual;
export function membership(category) {
    const aliases = {Corporate: 'Firm', Firms: 'Firm', 'Associate Expert': 'Associate', 'Non - Practicing Lead Member': 'Lead'};
    return memberships[aliases[category] ?? category];
}
