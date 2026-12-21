// src/app/[locale]/datenschutz/privacy-en.tsx
//
// English version of the privacy policy. Content-identical translation of
// datenschutz-de.tsx. Every change to the German version must be carried
// over here.

import PrivacyDocument, { type PrivacySection } from "./privacy-document";

const INTRO: string[] = [
  "This privacy policy informs you about the processing of personal data when you use my website. Personal data is any information relating to an identified or identifiable natural person.",
  "This website provides information about my services, allows you to get in touch with me and offers digital tools such as the Übergabe-Check, a self-assessment of a company's organisational readiness for handover.",
];

const SECTIONS: PrivacySection[] = [
  {
    title: "Controller",
    block: [
      "Seref Sahil",
      "Change-Werkstatt Sahil",
      "Wiesendorfstraße 6",
      "73433 Aalen",
      "Germany",
      "",
      "Email: seref.sahil@change-werkstatt-sahil.com",
      "Phone: +49 176 840 765 07",
    ].join("\n"),
  },
  {
    title: "Purposes and legal bases of processing",
    paragraphs: ["I process personal data in particular for the following purposes:"],
    list: [
      "Providing the website and operating it securely",
      "Processing technically necessary connection data and server log files",
      "Handling enquiries submitted via the contact form",
      "Arranging appointments via an external booking service",
      "Communicating by email or telephone",
      "Carrying out and evaluating the Übergabe-Check on organisational readiness for handover",
      "Storing the answers given in the Übergabe-Check and the evaluation results calculated from them",
      "Preparing and providing a personal results and working report",
      "Sending the results report by email, if you request it",
      "Sending occasional professional insights, if you have expressly consented to this",
      "IT security and prevention of misuse",
    ],
    after: [
      "The legal bases are in particular Art. 6(1)(b) GDPR for pre-contractual measures and the performance of contractual services or services you have requested, Art. 6(1)(f) GDPR on the basis of my legitimate interest in the secure and efficient operation of my website, and, where required, Art. 6(1)(a) GDPR on the basis of your consent.",
    ],
  },
  {
    title: "Hosting and provision of the website",
    paragraphs: [
      "My website is provided via Vercel. The provider is Vercel Inc., USA.",
      "When you visit the website, technically necessary data is processed in order to deliver the website and ensure its secure operation. This may include in particular your IP address, the date and time of access, the page requested, the referrer URL, browser, operating system and other technical connection data.",
      "This data may be processed in server log files and serves in particular to provide the website and to ensure its stability, error analysis and security. According to Vercel, runtime logs are retained for one hour under the plan currently in use.",
      "The legal basis is Art. 6(1)(f) GDPR. My legitimate interest lies in the secure and reliable operation of my website.",
      "When Vercel is used, personal data may be processed outside the European Economic Area, in particular in the USA. The safeguards provided for under data protection law are used for such transfers.",
    ],
  },
  {
    title: "Contacting me and the contact form",
    paragraphs: [
      "If you contact me via the contact form, by email or by telephone, I process the information you provide, for example your name, email address, company, telephone number and the content of your message.",
      "In the contact form, name, email address and message are mandatory. Without this information the enquiry cannot be sent. Providing your company and telephone number is voluntary.",
      "The information from the contact form is not stored in a database of the website. It is transmitted as an email to my business mailbox, described under “Business email communication / Microsoft 365”, via the service described under “Sending emails / Resend”.",
      "To protect against automated mass enquiries, your IP address is briefly processed in the server's working memory when you submit the form, in order to limit the number of requests per minute. It is not stored in a database.",
      "The processing takes place in order to handle your enquiry and to communicate with you.",
      "The legal basis is Art. 6(1)(b) GDPR insofar as your enquiry relates to a possible collaboration or contract. Otherwise, the processing is based on Art. 6(1)(f) GDPR. My legitimate interest lies in handling incoming enquiries efficiently.",
      "I keep such data for as long as is necessary to handle and document your enquiry. Statutory retention obligations remain unaffected.",
    ],
  },
  {
    title: "Appointment booking via Microsoft Bookings",
    paragraphs: [
      "To arrange appointments, I link to Microsoft's “Bookings with me” booking page (outlook.office.com). The booking page opens in a new window and is not embedded in my website. Data is only transmitted to Microsoft once you open this link.",
      "To make a booking, you provide in particular your name, your email address and the preferred appointment there. I process this information to arrange and hold the appointment.",
      "The legal basis is Art. 6(1)(b) GDPR insofar as the booking relates to a possible collaboration, and otherwise Art. 6(1)(f) GDPR. My legitimate interest lies in making it easy to arrange appointments.",
      "When Microsoft services are used, processing of personal data outside the European Economic Area, in particular in the USA, cannot be ruled out. Microsoft's privacy information also applies.",
    ],
  },
  {
    title: "Übergabe-Check on organisational readiness for handover",
    paragraphs: [
      "On my website you can voluntarily take the Übergabe-Check, a self-assessment of your company's organisational readiness for handover. The check is available in German only.",
      "In the Übergabe-Check you respond to 24 statements on six areas of organisational readiness for handover. Your answers are processed in order to calculate the respective dimension scores and the associated evaluation texts.",
      "Based on certain individual answers, additional notes may be generated on aspects that merit closer examination with regard to a possible handover of the company.",
      "The Übergabe-Check provides an initial structured indication. It is not a comprehensive organisational analysis or personal succession advice. No automated decision is made that produces legal effects concerning you or similarly significantly affects you.",
    ],
  },
  {
    title: "Taking the check without contact details",
    paragraphs: [
      "To take the Übergabe-Check, you do not initially need to provide your name or email address.",
      "Your answers and the results calculated from them are initially stored under a technical identifier. At this point they are not directly linked to your name or email address.",
    ],
  },
  {
    title: "Personal results and working report",
    paragraphs: [
      "After completing the Übergabe-Check, you can voluntarily request a personal results and working report by email.",
      "If you use this option, the contact details you provide are linked to the check you completed before. From this point on, the answers and evaluation results can be attributed to you personally.",
      "In addition to the results already displayed, the personal results and working report may contain further content intended for working with the results, for example a summary of the profile, selected questions for internal discussion and suggestions for possible next steps.",
      "To request the report, your name, email address and confirmation of the privacy notice are required. Without this information the report cannot be sent. Providing your company is voluntary.",
      "Your contact details are used to provide the results report you requested and to enable the communication directly related to it.",
      "The email containing the report includes a link to your results page. Anyone who knows this link can view the results, so please share it only deliberately. Results, comparison and participation pages are blocked for search engines, and when you follow external links from these pages, their address is not passed on to the linked site. When the data is deleted after the periods stated under “Retention period for Übergabe-Check data”, the link also becomes invalid.",
      "Each time a report is requested, I receive an internal notification by email. It contains only your name, your email address, your company if provided, and the time of the request. Your answers, the calculated results and the link to the results page are not included. The notification serves to let me know about the request so that I can respond to any questions.",
      "Requesting the results report does not constitute a subscription to a newsletter. Your email address will not automatically be used for newsletters or other regular promotional emails as a result.",
      "In the form, you can additionally consent, on a voluntary basis, to receive occasional professional insights on business succession. In this case, the consent and the time it was given are stored. Consent is not a prerequisite for receiving the report. The legal basis is Art. 6(1)(a) GDPR. You can withdraw your consent at any time with effect for the future, for example by email to the address given above. This information is deleted together with your contact details after the periods stated under “Retention period for Übergabe-Check data”.",
    ],
  },
  {
    title: "Perspective comparison",
    paragraphs: [
      "The perspective comparison allows the assessments of several people regarding the same company to be combined and compared. For this purpose, the initiator of the perspective comparison can create invitation links for other people, for example managers or key people, and pass them on.",
      "To set up a perspective comparison, the initiator's name and email address are required. The contact details are needed to provide access to the comparison and to send the related notifications. Setting up the comparison also provides the personal results and working report.",
      "When creating an invitation, the initiator can voluntarily add a short note. The form expressly asks not to enter names but a role or an area, for example “Production”. The note is visible only in the initiator's management view and is not passed on to the invited person. If it nevertheless contains information about a specific person, this data does not come from the person concerned but from the initiator. It is used solely to keep track of the invitations and is deleted together with the perspective comparison.",
      "When someone takes part, in particular the role assigned via the invitation link, the answers to the Übergabe-Check and the dimension scores calculated from them are processed and assigned to the respective perspective comparison.",
      "The comparison evaluation may show aggregated results for different roles as well as differences between the assessments. It serves to make agreement and differing perceptions visible.",
      "The results are not described as fully anonymous. Particularly in small groups of participants, it may be possible to attribute individual assessments to a specific person despite aggregated or role-based presentation. Participants are informed of this before taking part.",
      "The initiator of the perspective comparison has access to the intended comparison evaluation. The initiator may also be informed by email when other invited people have taken part or new results are available in the perspective comparison they set up. These notifications serve exclusively to carry out and provide the perspective comparison set up by the initiator and are not a subscription to a newsletter or any other promotional communication.",
      "The legal basis for processing in connection with the requested provision of the results report or the perspective comparison is Art. 6(1)(b) GDPR, insofar as the processing is necessary to provide the service requested by the user. Insofar as processing is additionally based on consent, the legal basis is Art. 6(1)(a) GDPR.",
    ],
  },
  {
    title: "Storage of Übergabe-Check data / Supabase",
    paragraphs: [
      "I use Supabase to store and technically process the data of the Übergabe-Check.",
      "In particular, the following data may be processed:",
    ],
    list: [
      "technical identifier of the check",
      "answers to the statements of the Übergabe-Check",
      "dimension scores calculated from them",
      "notes generated on the basis of individual answers",
      "technical details of the check, including the time, the version of the statements and a source indication (a campaign identifier or only the domain of the referring page, never its full address)",
      "where applicable, name and email address, if you request a personal results and working report or set up a perspective comparison",
      "where applicable, your company and your voluntary consent to receive professional insights, together with the time it was given",
      "for a perspective comparison, additionally its title, the role assigned to each participation, the status of the invitations, optional notes on invitations and the technical access identifiers of those involved",
    ],
    after: [
      "The Supabase project used for the Übergabe-Check is operated in a European server region.",
      "Insofar as personal data is nevertheless processed outside the European Economic Area in the course of technical provision or support, this takes place in compliance with the applicable data protection requirements and using appropriate safeguards.",
    ],
  },
  {
    title: "Retention period for Übergabe-Check data",
    paragraphs: [
      "A uniform retention period of six months applies to all Übergabe-Check data.",
      "An individual check is deleted completely six months after it was completed. This also applies if you have requested a personal results and working report: your contact details, your consents and any feedback on the check are deleted together with the check.",
      "A perspective comparison is deleted completely six months after its last substantive activity, together with all invitations, notes and the checks of those involved, including the initiator's contact details. The last substantive activity is the most recent of the following events: setting up the comparison, creating an invitation, redeeming an invitation or receiving an assessment. Merely viewing a page does not extend this period.",
      "Upon deletion, the associated results, management and invitation links become invalid. Deletion is carried out automatically by a routine that runs daily.",
      "Before deletion, each check is included in aggregated statistics that I use to further develop the Übergabe-Check. These contain only counts per quarter, for example how often a response level was chosen, and no identifiers, no free text, no contact details, no company names and no reference to a perspective comparison. Quarters with fewer than five checks are combined with the following quarter. These statistics do not allow any conclusions to be drawn about individual persons or companies.",
      "Longer retention periods apply only where statutory retention obligations exist. Emails exchanged via my mailbox are subject to the information under “Business email communication / Microsoft 365”.",
    ],
  },
  {
    title: "Sending emails / Resend",
    paragraphs: [
      "I use Resend for the technical sending of emails. This applies in particular to the delivery of requested personal results and working reports, notifications to the initiator of a perspective comparison and, where applicable, other email communication triggered via the website.",
      "In the process, the data required for delivery is processed. This may include in particular your email address, your name, the content of the respective message and technical information about the sending.",
      "The processing takes place in order to provide the communication or service you requested and to ensure the reliable technical delivery of the email.",
      "When Resend is used, personal data may be processed in the USA. The safeguards provided for under data protection law are used for such international transfers.",
    ],
  },
  {
    title: "Business email communication / Microsoft 365",
    paragraphs: [
      "My business email mailbox is operated via Microsoft 365 (Outlook). It receives emails you send to me directly as well as the messages to me triggered via the website, in particular enquiries from the contact form and the internal notification about a request for a results report. Emails I send to you are also sent via this mailbox and stored there.",
      "In the process, the information contained in the respective email is processed, for example your name, your email address, the content of the message and technical information about sending and receipt.",
      "The legal basis is Art. 6(1)(b) GDPR insofar as the communication relates to a possible collaboration or contract. Otherwise, the processing is based on Art. 6(1)(f) GDPR. My legitimate interest lies in reliable business communication.",
      "I keep emails for as long as is necessary to handle and document the respective matter. Statutory retention obligations remain unaffected.",
      "When Microsoft services are used, processing of personal data outside the European Economic Area, in particular in the USA, cannot be ruled out. The safeguards provided for under data protection law are used for such transfers.",
    ],
  },
  {
    title: "Cookies, tracking and Vercel Analytics",
    paragraphs: [
      "I do not use any marketing or retargeting cookies.",
      "If you open a language version that does not match your browser's language setting, or if you switch languages, the technically necessary cookie “NEXT_LOCALE” is set. It stores the selected language and is deleted when you close your browser.",
      "While you are completing the Übergabe-Check, your answers are stored in your browser's local storage (localStorage) so that you can continue after an interruption. This interim state is not transmitted to me. It is deleted as soon as you submit the check or start again. Otherwise it remains stored until you delete it via your browser settings.",
      "When you switch languages, the current scroll position is briefly stored in your browser's session storage (sessionStorage) so that the page in the other language appears at the same position. The entry is removed immediately after the page change.",
      "Storing this information on your device and reading it is necessary in order to provide the functions you have requested (Section 25(2) No. 2 TDDDG, the German Telecommunications Digital Services Data Protection Act). Any further processing is based on Art. 6(1)(f) GDPR.",
      "I use Vercel Analytics for the statistical analysis of the use of my website. In the process, usage data is processed in order to analyse, for example, page views and the technical use of the website statistically.",
      "Vercel Analytics works without cookies. According to Vercel, visits are distinguished by means of a hash value derived from the request, which is discarded after 24 hours. In particular, the page visited, the referrer, the approximate location, operating system, browser and device type are recorded. In the Übergabe-Check, individual steps are also counted, for example reaching a section or submitting the check. No answers or contact details are transmitted. For results, comparison and participation pages, the identifier contained in the address is removed before transmission, so that Vercel Analytics only learns the type of page.",
      "I do not use Vercel Analytics to create personal user profiles for advertising purposes or to track users across different websites.",
      "Insofar as no consent is required, the legal basis is Art. 6(1)(f) GDPR. My legitimate interest lies in the technical optimisation and statistical analysis of my website.",
      "Should services that require prior consent be used in future, they will only be used after consent has been given, and this privacy policy will be amended accordingly.",
    ],
  },
  {
    title: "Recipients and processors",
    paragraphs: [
      "I use technical service providers to provide my website and the functions offered through it.",
      "These include in particular providers for:",
    ],
    list: [
      "hosting and provision of the website",
      "database and storage of Übergabe-Check data",
      "technical sending of emails",
      "provision of my email mailbox",
      "appointment booking",
    ],
    after: [
      "Insofar as these service providers process personal data on my behalf, the processing is based on the agreements required under data protection law.",
      "Personal data is only passed on to other recipients if this is necessary to provide a service you have requested, if there is a legal obligation, if you have consented, or if another legal basis permits the transfer.",
    ],
  },
  {
    title: "Transfers to third countries",
    paragraphs: [
      "When individual technical service providers are used, it cannot be ruled out that personal data is processed outside the European Union or the European Economic Area.",
      "Where there is no adequacy decision of the European Commission for the respective third country, such a transfer only takes place in compliance with the requirements of Art. 44 et seq. GDPR and using appropriate safeguards, where required.",
    ],
  },
  {
    title: "Your rights",
    paragraphs: ["Subject to the statutory requirements, you have in particular the following rights:"],
    list: [
      "Right of access under Art. 15 GDPR",
      "Right to rectification under Art. 16 GDPR",
      "Right to erasure under Art. 17 GDPR",
      "Right to restriction of processing under Art. 18 GDPR",
      "Right to data portability under Art. 20 GDPR",
      "Right to object under Art. 21 GDPR",
      "Right to withdraw consent under Art. 7(3) GDPR",
    ],
    after: [
      "Withdrawing consent does not affect the lawfulness of processing carried out on the basis of the consent before its withdrawal.",
      "Where processing is based on Art. 6(1)(f) GDPR, you have the right, subject to the statutory requirements, to object to the processing on grounds relating to your particular situation.",
      "To exercise your rights, you can contact me at any time using the contact details given above.",
    ],
  },
  {
    title: "Right to lodge a complaint with a supervisory authority",
    paragraphs: [
      "Under Art. 77 GDPR, you have the right to lodge a complaint with a data protection supervisory authority if you consider that the processing of your personal data infringes the GDPR.",
    ],
  },
  {
    title: "Data security",
    paragraphs: [
      "I use appropriate technical and organisational measures to protect personal data against loss, manipulation, misuse and unauthorised access.",
      "Data transmission between your browser and my website is encrypted. However, complete security of electronic data transmission cannot be guaranteed.",
    ],
  },
  {
    title: "Status and changes",
    paragraphs: [
      "I update this privacy policy when changes to the services used, the data processing or the legal framework make this necessary.",
      "Last updated: December 2026",
    ],
  },
];

export default function PrivacyEn() {
  return (
    <PrivacyDocument
      lang="en"
      title="Privacy policy"
      tocLabel="Contents"
      intro={INTRO}
      sections={SECTIONS}
    />
  );
}
