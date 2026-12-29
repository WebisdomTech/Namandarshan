// SSR for the three legal/policy pages, which share one layout:
//   src/pages/Disclaimer.tsx        → /disclaimer
//   src/pages/PrivacyPolicy.tsx     → /privacy-policy
//   src/pages/TermsConditions.tsx   → /terms-conditions
//
// All three are hardcoded in React, so the copy below is a transcription of the
// JSX text nodes — same headings, same order, same wrapper classes.

import { esc } from '../html.js';
import { container, layout, DEFAULT_SEO_DESCRIPTION, DEFAULT_SEO_TITLE } from '../components/layout.js';
import type { RenderResult } from '../types.js';

/** The shared shell: centered title block + a `prose` body. */
const policyPage = (
  pathname: string,
  search: string,
  heading: string,
  subheading: string,
  proseClass: string,
  bodyHtml: string
): string =>
  layout(
    pathname,
    search,
    container(
      `<div class="max-w-4xl mx-auto space-y-8">
                    <div class="text-center space-y-4">
                        <h1 class="font-display text-4xl md:text-5xl font-bold text-stone-900">${esc(heading)}</h1>
                        <p class="text-xl text-stone-600">${esc(subheading)}</p>
                    </div>

                    <div class="${proseClass}">${bodyHtml}</div>
                </div>`,
      'py-12 md:py-20'
    )
  );

const p = (className: string, text: string): string =>
  `<p class="${className}">${esc(text)}</p>`;

const h3 = (text: string): string =>
  `<h3 class="text-xl font-bold mt-8 mb-4 text-stone-900">${esc(text)}</h3>`;

const h4 = (text: string): string => `<h4 class="font-bold mt-6 mb-2">${esc(text)}</h4>`;

const ul = (className: string, items: string[]): string =>
  `<ul class="${className}">${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;

/* ------------------------------------------------------------------ */
/* /disclaimer                                                         */
/* ------------------------------------------------------------------ */

const DISCLAIMER_PARAGRAPHS = [
  'NamanDarshan provides professional pilgrimage assistance, ritual coordination, and darshan guidance services. Please be advised that NamanDarshan is an independent facilitator and is not affiliated with, nor a representative of, any temple trust or government authority.',
  'We do not offer, sell, or guarantee "VIP Darshan" tickets, priority access, or special entry passes. All darshan access, queue management, and ritual protocols are determined exclusively by the respective temple authorities and are subject to their rules, daily schedules, and real-time availability.',
  'Our services are limited to the professional facilitation, logistics, and guidance of your visit. By booking with us, you acknowledge that you are engaging a private service provider for assistance and coordination, not a direct provider of temple entry.',
  'NamanDarshan operates solely as a technology-enabled platform that facilitates connections between pilgrims and independent third-party service providers. We do not directly deliver, supervise, or control the services rendered by such individuals, and accordingly, NamanDarshan shall not be held responsible or liable for any act, omission, conduct, or outcome attributable to any third-party provider engaged through our platform.',
];

export const renderDisclaimer = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => ({
  head: {
    title: 'Disclaimer - Naman Darshan',
    description: 'Please read our disclaimer regarding our independent facilitation services.',
    canonical,
  },
  body: policyPage(
    pathname,
    search,
    'Disclaimer',
    'Please read our service disclaimer carefully.',
    'prose prose-stone max-w-none text-stone-700 space-y-6',
    DISCLAIMER_PARAGRAPHS.map((text) => p('leading-relaxed text-lg', text)).join('')
  ),
});

/* ------------------------------------------------------------------ */
/* /privacy-policy                                                     */
/* ------------------------------------------------------------------ */

const PRIVACY_BODY = [
  p(
    'leading-relaxed',
    'Naman Request Darshan Assistance understands your concern for privacy and makes sure of protecting the personal information of the customers; including their names, addresses and contact details they share with us. We, being a reliable travel agency of India, take every step to protect your privacy.'
  ),
  `<p>${esc('For visiting Naman Request Darshan Assistance website, you don’t need to reveal your personal information. The individual user exploring our website remains completely anonymous.')}</p>`,
  h3('Cookies:'),
  `<p>${esc('It is true that few of our web pages use “cookies” to serve the customers better and to provide them with the personalized information they need from our site. Cookies only identify the websites to smooth the progress of your next visit to our site. Information that we collect through them is used only to analyze and improve our services for you. No individual information related to your identity is collected or used in this process.')}</p>`,
  h3('What Personal Details Naman Request Darshan Assistance Collects & How These are Used:'),
  `<p>${esc('If you make any booking/purchasing or sign-up for newsletters of our website, e-commerce transactions, Naman Request Darshan Assistance collects the following personal information from you while transacting:')}</p>`,
  ul('list-disc pl-6 space-y-1 mt-2', [
    'Name',
    'Contact Number',
    'Address',
    'Credit Card details',
    'Age',
    'Email I’d',
  ]),
  p(
    'mt-4',
    'Naman Request Darshan Assistance does not share or deal for any of the above sensitive information without the permission of its users or customers. The above-mentioned information is collected from the users/customers/travelers for the following usage:'
  ),
  h4('To Book a Service:'),
  `<p>${esc('Names, addresses, phone numbers and age details are shared with related service providers, including hotels, or bus services to provide reservation and booking to the customers or travelers.')}</p>`,
  h4('To Send Promotional Offers:'),
  `<p>${esc('Naman Request Darshan Assistance uses details like mobile numbers and email Id for sending information about any promotional offers. We often sponsor promotions and lucky draws to give members an opportunity to win discounts on travel or other prizes. This is also optional and the user can unsubscribe for such emails. In such cases, customers remain unaware of ongoing promotional discounts.')}</p>`,
  h4('Member Registration:'),
  `<p>${esc('If you opt to be a registered member of our website, information like name, address, telephone number, e-mail address, a unique login name and password are asked. This information is collected on the registration form for various purposes like')}</p>`,
  ul('list-disc pl-6 space-y-1 mt-2', [
    'User recognition',
    'To complete the package services',
    'To let us connect with you for customer service purposes, if necessary',
    'To contact you in order to meet your specific needs; and',
    'To improve our products and services',
    'To confirm your new member registration and each booking you do.',
  ]),
  h3('Surveys:'),
  `<p>${esc('Naman Request Darshan Assistance identifies the importance of its customers’ opinion. It often conducts surveys and uses the personal identification information to invite its regular customers to take part in the surveys. Customers can take part in these surveys completely on their own choice. Typically, we conduct surveys to know about their experiences with Naman Request Darshan Assistance and to make our website, mobile site more user-friendly for its members. Survey contestants remain anonymous.')}</p>`,
  h3('Safeguard Sensitive Information:'),
  `<p>${esc('Sensitive information like Credit/Debit Card and Net Banking Details are mainly collected by the payment gateways and banks and not by Naman Request Darshan Assistance. However, if still this information is stored on our site, it remains completely unshared and safe, excluding that if it has been shared with any third party by fault through you while browsing our website. Sometimes, such information is shared with certain third parties to process the Cashback offers & discounts, if applicable.')}</p>`,
  h3('Automatic Logging of Session Data:'),
  `<p>${esc('We record session data of the users, which includes IP address, OS, browser software and the activities of the user on his device. We collect session data to evaluate user behavior. It helps us in identifying the problems with our servers and lets us improve our systems. This information does not identify any visitor personally and only examines the user’s rough geographic location.')}</p>`,
  `<p>${esc('Naman Request Darshan Assistance takes maximum initiatives possible to protect the information you share with us. We have taken advanced technology and security measures along with strict policy guidelines to secure the privacy of our customers and save their information from any unwanted access. We are constantly enhancing our security measures using more advanced technology.')}</p>`,
  `<p>${esc('Our privacy policy may change due to any unforeseen circumstances and enhancement of technologies. To get access to our new privacy policy, keep checking the websites regularly and identify our latest policies.')}</p>`,
  p(
    'font-bold text-center mt-8',
    'Thank you for using Naman Request Darshan Assistance! We assure you a safe transaction.'
  ),
].join('');

export const renderPrivacyPolicy = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => ({
  head: {
    title: 'Privacy Policy | Naman Darshan',
    description: 'Your privacy is important to us. Learn how Naman Darshan protects your personal information.',
    canonical,
  },
  body: policyPage(
    pathname,
    search,
    'Privacy Policy',
    'Your privacy is important to us.',
    'prose prose-stone max-w-none text-stone-700',
    PRIVACY_BODY
  ),
});

/* ------------------------------------------------------------------ */
/* /terms-conditions                                                   */
/* ------------------------------------------------------------------ */

const TERMS_BODY = [
  p(
    'leading-relaxed',
    'The travel site Naman Sulabh Darshan, is offering pilgrimages packages for hassle free Sulabh Darshan, you can opt for with accommodation and without accommodations. By accessing or using this site or using any of its services, you are agreed on the terms and conditions mentioned below, including any supplementary guidelines and future modifications.'
  ),
  `<p>${esc('Naman Sulabh Darshan may change, alter or remove any part of these below-written Terms and Conditions without any prior notice. Any changes done in this Terms and Conditions of Use will be applicable the moment they are posted on the site. You need to re-check the “Terms & Conditions” link to be fully aware of the entire scenario.')}</p>`,

  h3('1. Agreement between the Clients & Naman Sulabh Darshan'),
  `<p>${esc('While accessing, using, browsing or making a booking through Naman Sulabh Darshan, users have to accept that they have agreed to the terms and conditions of our portal. In case of any violation, Naman Sulabh Darshan reserves all the rights for taking any legal actions against them.')}</p>`,

  h3('2. Prices on the Website'),
  `<p>${esc('The price, which we offer on Naman Sulabh Darshan, generally includes accommodation charges if you have not chosen accommodation then accommodation charges will not be applicable, taxes (unless specified otherwise) and some meals (Breakfast /Lunch / Dinner). It never comprises any personal expense or other additional charges like telephone calls, personal-man services, entrance fees of any monuments and bar charges, etc.')}</p>`,

  h3('3. Mode of Payments & the Policies'),
  `<p>${esc('Our payment gateway is completely secure and customers can make the online payments through a safe transaction process that ensures their personal security codes will not be revealed in any circumstances.')}</p>`,
  `<p>${esc('Modes of payment available at Naman Sulabh Darshan for online bookings are:')}</p>`,
  ul('list-disc pl-6 space-y-1 mt-2', [
    'Credit/Debit Cards: Visa, Master, Amex, Maestro & RuPay',
    'Net Banking: All Major Banks Supported',
    'Wallet: MobiKwik, PhonePe, AmazonPay & Others',
    'UPI & GooglePay',
    'EMI: HSBC, RBL, ICICI and another bank for EMI',
    'PayPal: Pay with PayPal',
    'ePayLater: Travel Now, Pay Later',
  ]),

  h3('4. Use of Website'),
  `<p>${esc('In case of your use of this website, you agree that:')}</p>`,
  ul('list-disc pl-6 space-y-2 mt-2', [
    'You have the legal authority to create an obligatory legal requirement and enter into these Terms of Use.',
    'You will use this site as per its Terms of Use.',
    'You will use the website only to make lawful bookings for you or another person for whom you are officially approved to do these kinds of bookings. You will also inform other persons about the Terms and Condition of the website',
    'You will provide accurate information about every official document and other important details like name and DOB to the site in case you are planning a trip with it.',
    'In case of any error or mistake in the process of information, you will be solely responsible for the same.',
    'All information provided by you to this site should be accurate, updated and complete,',
    'If you have an account on this site, you are advised to secure it with your login details, including login ID and password. You will be entirely responsible for any use or misuse of your account.',
    'Naman Sulabh Darshan reserves the right to deny access to its Website to anyone, at any time without any notice and for any reason, including, but not restricted to, for the violation of its Terms of Use.',
  ]),

  h3('5. Communication policy of the site'),
  ul('list-disc pl-6 space-y-2', [
    'On transacting with this site, you will receive an email from Naman Sulabh Darshan for the status of your transaction. The email will be sent to the e-mail address provided by you and Naman Sulabh Darshan is not responsible for the receipt of the supposed email in your inbox. Be careful in providing the right e-mail I’d.',
    'The customer acknowledges that the SMS sent by Naman Sulabh Darshan is an added facility(coming soon) for the convenience of the customers. It is not compulsory as per the law to provide SMS service alerts to the customers. If you don’t receive any SMS for any reason, Naman Sulabh Darshan is not liable for the same.',
  ]),

  h3('6. Booking Policy'),
  `<p>${esc('The total price displayed on the site includes all applicable government taxes.')}</p>`,
  `<p>${esc('You are required to pay the entire amount prior to the confirmation of your booking.')}</p>`,
  `<p>${esc('To get an infant’s ticket issued, the age of infant must be below 2 yrs and make sure that they have valid proof-of-age documents when they’re checking in and remember that the infant must be accompanied by an adult at least 18 years old. You can book no more than one infant per adult. To avail infant fares; the infant must be under 24 months of age throughout the entire itinerary that you’re booking. If the age of an infant is 24 months or above then you need to book a separate booking as a child.')}</p>`,
  `<p>${esc('To get any child ticket issued, the age of the child must be between 2-12 years and make sure that they have valid proof-of-age documents when they’re checking in and remember that the child must be accompanied by an adult at least 18 years old.')}</p>`,

  h3('7. Holidays Amendment & Cancellation Policy'),
  ul('list-disc pl-6 space-y-2', [
    'For cancellations done prior to 30 days or more of the date of departure, initial deposit amount or 25% of the tour cost (if fully paid) will be charged as cancellation charges.',
    'For cancellations done between 29 days to 15 days prior to the date of departure, 50% of the tour cost will be charged as cancellation charges.',
    'For cancellations done between 14 days to 8 days of the tour, 75% of the tour cost will be charged as cancellation charges',
    'For cancellations done within 8 days of the tour, 100% cancellation charges will apply and you will receive no refunds.',
  ]),
  p('text-sm italic mt-2', 'Subject to change'),

  h3('8. Refund Policy'),
  `<p>${esc('Naman Sulabh Darshan will process the refund only after getting cancellation request/claim from the customer/travel agent/corporate company through my booking section or email.')}</p>`,
  `<p>${esc('Refunds against the cancellation of the packages will be credited directly in customers mode of payment.')}</p>`,
  `<p>${esc('Naman Sulabh Darshan will process the refund within 72 hours only.')}</p>`,
  `<p>${esc('Due to Banking Procedures, Refund in credit cards may take a duration of 72 hours while it may take 7 days in case of net banking transactions')}</p>`,
  `<p>${esc('As a guided darshan facilitation service provider, Naman Darshan is not responsible for cancellations, delays, or disruptions arising from decisions of temple authorities, administrative restrictions, adverse weather conditions, natural calamities, security concerns, or any other circumstances beyond our control. In such cases, any eligible refund will be processed after deduction of applicable platform and service fees.')}</p>`,

  h3('9. Refunds in cases where Hotel is declared as Insolvent or Bankrupt'),
  `<p>${esc('Naman Sulabh Darshan shall not be liable to pay any refunds whatsoever in cases where the Hotel closes its operations or declares itself as insolvent')}</p>`,
  `<p>${esc('The customers or clients or agents shall not hold the Naman Sulabh Darshan liable to pay the refunds as assured at the time of booking of the ticket in cases where the Hotel closes its operation or declares itself as insolvent.')}</p>`,
  `<p>${esc('On the basis of assurity given by hotels, Naman Sulabh Darshan may sometimes refund the amount to the customer but Naman Sulabh Darshan reserves the right to recover the refunded amount in the event of hotels getting shut down/non-operational/bankrupt.')}</p>`,

  h3('10. Copyright & Trademark'),
  `<p>${esc('Products, services and contents displayed on Naman Sulabh Darshan are the properties of this website. Any unauthorized copy & use of the trademark product & services without prior concern will be taken as larceny and strict actions may be taken against the concerned person/organization/company.')}</p>`,
  `<p>${esc('Naman Sulabh Darshan gives you a limited right to enter, explore, use and transact on its site. You agree not to misuse its materials and interrupt the operation of this Site in any way. You understand that except for information, products or services supplied by Naman Sulabh Darshan do not endorse any other information in any way. You also understand that Naman Sulabh Darshan does not assure that files available for downloading through the site will be free from any type of viruses.')}</p>`,

  h3('11. Availability, Rules of Service'),
  `<p>${esc('Many products and services displayed on the Site may not be available for booking in your location or country. So, the reference to any such products and services on the site does not imply your particular geographical location. Products and services also are subject to availability and the company is not responsible if any product is unavailable or sold out.')}</p>`,
  `<p>${esc('Each product and service offered by the website is governed by the rules and regulations of the respective service provider. You are requested to refer to their rules and regulations as well, before booking with us.')}</p>`,

  h3('12. Transmitted Material'),
  `<p>${esc('Internet communications can’t be completely private or secure. You understand that any message or information that you have sent to this site can be intercepted by others unless there is a special notice (for example, credit card information) that is encrypted. Sending a message to Naman Sulabh Darshan does not cause the site to have any special responsibility.')}</p>`,
  `<p>${esc('The copyright in the contents of this website belongs to Naman Sulabh Darshan. Copying any part or all the contents of this website without permission of Naman Sulabh Darshan is not allowed except to the extent that such copying or printing is essential for the purpose of availing the paid services offered.')}</p>`,

  h3('13. Offers, Contests and Interactions'),
  `<p>${esc('This site may run contests that may need you to send the materials or information about yourself or to offer prizes. All the offers and contests running on this website have their own rules, which you need to read before getting agreed for participation.')}</p>`,

  h3('14. Disclaimer and No Warranties'),
  `<p>${esc('You acknowledge that Naman Sulabh Darshan is a conciliator, which is not accountable for any 3rd party obligations due to rates, quality, and all other instances. You particularly agree that use of the services and the site is at your solitary risk. It is your duty to assess the exactness, comprehensiveness and expediency of all advice, opinions, services, merchandise and other information provided on the site. We don’t assure that the service will be uninterrupted or error-free.')}</p>`,
  `<p>${esc('Naman Sulabh Darshan can make improvements and/or changes on its website at any point of time. Naman Sulabh Darshan and its third party suppliers, licensors, and partners do not guarantee or make any representations about the use or the results of the use of the services, the site or any reference sites in terms of correctness, accuracy, reliability, or otherwise.')}</p>`,
  `<p>${esc('You acknowledge that uninterrupted access or use of this website can be prevented by certain factors that are not in control including, unavailability of products & services, inoperability or interruption of the Internet or other telecommunications services or certain technical work carried out on this Website. Naman Sulabh Darshan (Naman Sulabh Darshan) will not be answerable for any loss or damage whatsoever arising out of or in connection with any ability/inability while using the site.')}</p>`,

  h3('15. Hikes in Tariffs & Taxes'),
  `<p>${esc('We inform you on the prior basis that after the finalization of the tour package rates, for any hike in entrance fees, fuel cost, guide charges, and other services, you can be charged extra.')}</p>`,
  `<p>${esc('If the government revises some taxes on travel services, clients are liable to pay that extra amount.')}</p>`,

  h3('16. General Terms:'),
  `<p>${esc('Naman Sulabh Darshan, as being a reputed and responsible travel agency, provides you with the best possible information about the hotels and Sulabh Darshan. However, it is advised to all the clients to make a personal inquiry to avoid any confusion & mess.')}</p>`,
  `<p>${esc('We are not responsible for any delay & alteration in your trip due to unavoidable circumstances, which can be anything.')}</p>`,
  `<p>${esc('We are not responsible for any damage, loss or injury made during enjoying the holiday packages provided by us. You are accountable for your own safety measures.')}</p>`,
  `<p>${esc('We are also not accountable for any human error that went unnoticed by the clients and our staff.')}</p>`,
  p(
    'mt-4 font-semibold text-stone-900 border-l-4 border-orange-500 pl-4 py-2 bg-orange-50/50',
    'Namandarshan is responsible to complete your darshan but any loss of property or life during the travel or darshan is not the responsibility of Namandarshan.'
  ),
].join('');

export const renderTermsConditions = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => ({
  head: {
    title: 'Terms & Conditions | Naman Darshan',
    description: 'Please read our terms and conditions carefully regarding our spiritual pilgrimage services.',
    canonical,
  },
  body: policyPage(
    pathname,
    search,
    'Terms & Conditions',
    'Please read our terms and conditions carefully.',
    'prose prose-stone max-w-none text-stone-700',
    TERMS_BODY
  ),
});
