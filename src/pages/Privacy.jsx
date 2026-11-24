import { Link } from 'react-router-dom';
import { Shield, ShieldCheck, ArrowRight } from 'lucide-react';
import ScrollReveal from '../components/ScrollReveal';
import './Privacy.css';

// The Privacy Policy, mirrored from the CYBERPRO GLOBAL policy published
// at cyberpro.ke/privacy-policy and adapted for this website: the same
// commitments and legal structure, with contact requests routed to this
// site's own admissions inbox and contact page.

const SECTIONS = [
  {
    id: 'responsibilities',
    title: 'Our Responsibilities',
    body: [
      'It is the policy of CYBERPRO GLOBAL to maintain an environment that promotes ethical and responsible conduct in all online network activities. CYBERPRO GLOBAL recognizes its legal and ethical obligation to protect your personal information and data in that regard.',
      'To this end, CYBERPRO GLOBAL reserves the right and recognizes its obligation to:',
    ],
    list: [
      'Log network use and to monitor file server space utilization by users, and assume no responsibility or liability for files deleted due to violation of file server space allotments;',
      'Remove a user account on the network;',
      'Monitor the use of online activities. This may include real-time monitoring of network activity and/or maintaining a log of Internet activity for later review;',
      'Provide internal and external controls as appropriate and feasible, including the right to determine who will have access to our platforms and, specifically, to exclude those who do not abide by this Privacy Policy or our Terms and Conditions;',
    ],
  },
  {
    id: 'data-collection',
    title: 'Data Collection',
    body: [
      'We collect certain data from you directly, like information you enter yourself, and data about your participation in our platform, including from third-party platforms you connect with CYBERPRO GLOBAL. We also use third-party analytics to collect some data, like information about your device.',
    ],
    definitions: [
      {
        term: 'Identity Data',
        desc: 'Information we use to identify you, authenticate you as an authorized user of the services, communicate with you, and record any transactions you make. This includes first name, maiden name, last name, login/user ID and password details, marital status, title, date of birth, and gender.',
      },
      {
        term: 'Contact Data',
        desc: 'Includes billing address, postal address, email address, telephone number and mobile phone number.',
      },
      {
        term: 'Technical Data',
        desc: 'Includes internet protocol (IP) address, your login data, browser type and version, time zone setting and location, browser plug-in types and versions, operating system and platform, and other technology on the devices you use to access our services.',
      },
      {
        term: 'Usage Data',
        desc: 'Includes information about how you use our services.',
      },
      {
        term: 'Transaction Data',
        desc: 'Includes details of the services for which you have previously registered and/or in which you have been enrolled.',
      },
      {
        term: 'Assessment Data',
        desc: 'Information on your aptitude in certain technology-based subject areas and your performance on capabilities and learning needs assessments.',
      },
      {
        term: 'Profile Data',
        desc: 'Includes your interests, preferences, website browsing history, and demographic information such as age, gender, education level, feedback and survey responses.',
      },
      {
        term: 'Marketing, Communications and Support Data',
        desc: 'Includes your preferences with respect to receiving marketing from us and/or our third-party partners and your communication preferences. If you contact us for support or to report a problem or concern (regardless of whether you have created an account), we collect and store your contact information, messages, and other data about you like your name, email address, location, operating system, IP address, and any other data you provide or that we collect through automated means (which we cover below). We use this data to respond to you and research your question or concern, in accordance with this Privacy Policy.',
      },
    ],
  },
  {
    id: 'data-you-provide',
    title: 'Data You Provide',
    body: [
      'We may collect different data from or about you depending on how you use the services. When you create an account and/or use the services, we collect personal information, which includes any information about you from which you can be identified. The categories of personal information about you that we may collect, use, store or transfer (subject to your consent and/or requirements under applicable law) include the data categories described above, some of which constitute personal information only when combined with personal identifiers.',
    ],
  },
  {
    id: 'how-we-get-data',
    title: 'How We Get Data about You',
    body: [
      'We use tools like cookies, web beacons, data provided by you, and analytical services to analyze trends and administer the website, track users’ movement around the websites, and gather the data referenced above.',
    ],
  },
  {
    id: 'purpose',
    title: 'Purpose of Information',
    body: [
      'Before or at the time of collecting personal information, we will identify the purposes for which the information is being collected. These include, but are not limited to:',
    ],
    list: [
      'Identify the user/user account, give the user access to complete the registration process on the portal/web forms and access our services;',
      'Enable and deliver the services;',
      'To manage our relationship with you;',
      'Promptly inform the user of any updates or changes to our policies and services;',
      'Furnish the user with feedback on their participation and performance in the use of our services;',
      'Grant the user access to the portal, to enable the user to complete and submit reviews and/or submit completed questionnaires/surveys, make our services and the portal’s content available to the user, and continue to modify, maintain and enhance the user’s experience;',
      'Intermittently upgrade the user experience and functionality of our services while providing related customer services;',
      'Manage and protect the services (including troubleshooting, data analysis, testing, system review);',
      'Endeavor to respond to the users’ queries/enquiries and forward information requested by the user via electronic mail, text or other marketing channels.',
    ],
  },
  {
    id: 'sharing',
    title: 'Information Sharing and Disclosure',
    body: [
      'Depending on usage, we may share certain data about you with our business partners, analytics and data enrichment providers, your social media providers, companies helping us run promotions and surveys, and advertising companies who help us promote our services. We may also share your data as needed for security, legal compliance, or as part of a corporate restructuring. Finally, we can share data in other ways if it is aggregated, de-identified, or shared with your consent.',
      'We may share your data with third parties under the following circumstances or as otherwise described in this Privacy Policy:',
    ],
    list: [
      'With Service Providers, Contractors, and Agents — third-party companies who perform services on our behalf, like data analysis, marketing and advertising services (including retargeted advertising), email, and hosting services. These service providers may access your personal data and are required to use it solely, as we direct, to provide our requested service;',
      'With Business Partners — we have agreements with other websites and platforms to distribute our services and drive traffic to CYBERPRO GLOBAL;',
      'With Analytics and Data Enrichment Services — as part of our use of third-party analytics, we share certain contact information and data, or de-identified data as needed. De-identified data means data where we have removed things like your name and email address and replaced them with a token ID. This allows these providers to provide analytics services or match your data with publicly-available database information (including contact and social information from other sources). We do this to communicate with you in a more effective and customized manner;',
      'To Administer Promotions and Surveys — we may share your data as necessary to administer, market, or sponsor promotions and surveys you choose to participate in, as required by applicable law, or in accordance with the rules of the promotion or survey;',
      'For Advertising — we may use and share certain data with third-party advertisers and networks to show general demographic and preference information among our users;',
      'For Security and Legal Compliance — we may disclose your data to third parties in good faith if we believe the disclosure is: permitted or required by law; requested as part of a judicial, governmental, or legal inquiry, order, or proceeding; reasonably necessary as part of a valid subpoena, warrant, or other legally-valid request; reasonably necessary to enforce our Terms of Service, Privacy Policy, and other legal agreements; required to detect, prevent, or address fraud, abuse, misuse, potential violations of law (or rule or regulation), or security or technical issues; or reasonably necessary in our discretion to protect against imminent harm to the rights, property, or safety of CYBERPRO GLOBAL, our users, employees, members of the public, or our services, and to our auditors and legal advisors in order to assess our disclosure obligations and rights under this Privacy Policy;',
      'During a Change in Control — if CYBERPRO GLOBAL undergoes a business transaction like a merger, acquisition, corporate divestiture, or dissolution (including bankruptcy), or a sale of all or some of its assets, we may share, disclose, or transfer all your data to the successor organization during such transition or in contemplation of a transition (including during due diligence);',
      'After Aggregation/De-identification — we can disclose or use aggregate or de-identified data for any purpose;',
      'With Your Permission — with your consent, we may share data with third parties outside the scope of this Privacy Policy.',
    ],
  },
  {
    id: 'your-rights',
    title: 'Your Rights',
    body: [
      'Subject to applicable laws, you have the following rights:',
    ],
    list: [
      'The right to be informed of the use to which your personal data is to be put;',
      'The right to access your personal data;',
      'The right to object to the processing of all or part of your personal data;',
      'The right to correction of inaccurate or incomplete data;',
      'The right to object to and withdraw your consent to the processing of your personal data, except where required by law;',
      'The right to deletion of false or misleading data about you.',
    ],
  },
  {
    id: 'retention',
    title: 'Data Retention',
    body: [
      'CYBERPRO GLOBAL retains personal data, as necessary, for the duration of the relevant business relationship. We may also retain personal data for longer than the duration of the business relationship should we need to retain it to protect ourselves against legal claims, use it for analysis or historical record-keeping, or comply with our information management policies and schedules. If you request that we delete your personal data, CYBERPRO GLOBAL will make reasonable attempts to delete all instances of the information in their entirety. For requests for access, corrections, or deletion, please refer to the “Requesting Your Personal Data” section of this Privacy Policy.',
    ],
  },
  {
    id: 'security',
    title: 'Security of Information',
    body: [
      'CYBERPRO GLOBAL has implemented generally accepted standards of technology and operational security to protect personal data from loss or theft, unauthorized access, disclosure, copying, use or modification, alteration, or destruction. Only authorized CYBERPRO GLOBAL personnel and third-party service providers are provided access to personal data. These employees and service providers are required to treat this information as confidential. All access to our services is encrypted using industry-standard transport layer security technology (“TLS”). When you enter sensitive information, we encrypt the transmission of that information using secure socket layer technology (“SSL”). We also use HTTP strict transport security to add an additional layer of protection. Despite these precautions, CYBERPRO GLOBAL cannot guarantee that unauthorized persons will not obtain access to your personal data.',
    ],
  },
  {
    id: 'requests',
    title: 'Requesting Your Personal Data',
    body: [
      'Where granted by local law, you may have the right to request access to the personal data that we have collected about you for the purposes of reviewing, modifying, or requesting deletion of the data. You may also have the right to request a copy of the personal data that we have collected about you and to have any inaccuracies in that data corrected. In certain circumstances, you may also request that we cease processing your personal data.',
      'If you would like to make a request to access, review, or correct the personal data we have collected about you, or to discuss how we process your personal data, please contact us at admissions@cyberproglobal.com or through our contact page. To help protect your privacy and security, we will take reasonable steps to verify your identity, such as requiring a password and user ID, before granting access to your personal data. We will make reasonable attempts to promptly investigate, comply with, or otherwise respond to your requests as may be required by applicable law. Different laws may prevent us from providing access to your personal data or otherwise fully complying with your request depending upon the circumstances and the request — such as, for example, where producing your information may reveal the identity of someone else.',
      'We reserve the right to charge an appropriate fee for complying with your request where allowed by applicable law, and/or deny your requests where they may be manifestly unfound and/or excessive, or otherwise objectionable or unwarranted under applicable law.',
      'In addition, and where granted by applicable law, you have the legal right to lodge a complaint with a competent data protection authority. You may also unsubscribe from mailing lists or any registrations with any of the services by contacting us at the address provided at the bottom of this Privacy Policy.',
    ],
  },
  {
    id: 'children',
    title: "Personal Information Relating to a Child",
    body: [
      'CYBERPRO GLOBAL shall collect and process personal information related to a child only when consent has been granted by the child’s parent or legal guardian, or where the processing is in the best interests of the child. For the purposes of this clause, a child means a person as defined in the applicable laws of that country.',
    ],
  },
  {
    id: 'changes',
    title: 'Changes to Our Privacy Policy',
    body: [
      'We reserve the right to make changes to this Privacy Policy at any time and for any reason. You will be informed of any amendments to this Privacy Policy. You should check this page occasionally to review any changes. If we make material changes affecting you, as determined by CYBERPRO GLOBAL, we will notify you by posting the revised Privacy Policy on our website and, if you are a registered user of our platform, by providing notice through the CYBERPRO GLOBAL app or by email.',
      'The amendments to the Privacy Policy shall take effect from the date of publication on the company’s website. You will be deemed to have been made aware of, will be subject to, and will be deemed to have accepted the changes in any revised Privacy Policy after the date such revised Policy is published on the CYBERPRO GLOBAL website, or when a notice is served through the CYBERPRO GLOBAL app or by email.',
    ],
  },
  {
    id: 'contact',
    title: 'Contact Us',
    body: [
      'If you have any questions or feedback about this Privacy Policy, please contact us at admissions@cyberproglobal.com or through our contact page.',
    ],
  },
];

export default function Privacy() {
  return (
    <div className="privacy">
      <section className="privacy-hero">
        <span className="hero-nova__grain" aria-hidden="true" />
        <div className="container">
          <div className="privacy-hero__content">
            <div className="breadcrumb"><Link to="/">Home</Link><span>/</span><span>Privacy Policy</span></div>
            <h1 className="privacy-hero__title">
              Privacy Policy
              <Shield className="privacy-hero__icon" aria-hidden="true" />
            </h1>
            <p className="privacy-hero__desc">
              How CYBERPRO GLOBAL collects, processes, shares and stores your personal data —
              and the rights you hold over it.
            </p>
          </div>
        </div>
      </section>

      <section className="privacy-body">
        <div className="container privacy-body__grid">
          <aside className="privacy-index" aria-label="Policy contents">
            <p className="privacy-index__label">Contents</p>
            <ol>
              {SECTIONS.map(section => (
                <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>
              ))}
            </ol>
          </aside>

          <ScrollReveal className="privacy-doc" id="privacy-doc">
            <p className="privacy-doc__lead">
              We at CYBERPRO GLOBAL respect your privacy. This Privacy Policy is established to inform the users of
              CYBERPRO GLOBAL (CYBERPRO GLOBAL, “We”, “Us”) websites and services of the collection, processing, sharing
              and storing of your personal data. We are committed to conducting our business in accordance with these
              principles to ensure that the privacy of personal information is protected and maintained. Unless stated
              otherwise, this Privacy Policy applies when you visit or use the CYBERPRO GLOBAL website and/or services
              (our platforms). By accessing the platforms, you agree to be bound by the terms of this Privacy Policy.
              This statement should be read together with the applicable data protection laws and regulations and the
              CYBERPRO GLOBAL Terms and Conditions.
            </p>

            {SECTIONS.map((section, index) => (
              <section className="privacy-doc__section" id={section.id} key={section.id}>
                <h2 className="privacy-doc__heading">
                  <span className="privacy-doc__num">{String(index + 1).padStart(2, '0')}</span>
                  {section.title}
                </h2>
                {section.body?.map((paragraph, i) => (
                  <p key={i} className="privacy-doc__text">{paragraph}</p>
                ))}
                {section.definitions && (
                  <dl className="privacy-doc__defs">
                    {section.definitions.map(def => (
                      <div className="privacy-doc__def" key={def.term}>
                        <dt>{def.term}</dt>
                        <dd>{def.desc}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {section.list && (
                  <ul className="privacy-doc__list">
                    {section.list.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                )}
              </section>
            ))}

            <div className="privacy-cta" aria-label="Privacy questions">
              <ShieldCheck size={20} aria-hidden="true" />
              <div>
                <strong>Questions about your data?</strong>
                <p>Talk to our team — we handle every request personally.</p>
              </div>
              <Link to="/contact" className="btn btn-primary">Contact us <ArrowRight size={16} /></Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
