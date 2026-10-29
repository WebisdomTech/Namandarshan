// Duplicate Darshan assistance paths mapped to their canonical VIP Darshan paths.
// Source: 'Duplicate Darshan Pages' sheet of the Oct 2026 SEO audit (70 pairs); both URLs
// resolve to the same API record, and the -vipdarshan URL is the chosen canonical.
// Used by middleware.ts for 1-hop 301 redirects directly to the canonical 200 VIP URLs.

export const DARSHAN_ASSISTANCE_REDIRECTS: Record<string, string> = {
    // Swaminarayan Akshardham Gandhinagar Darshan
    '/darshan/swaminarayan-akshardham-gandhinagar-darshan-assistance': '/darshan/swaminarayan-akshardham-gandhinagar-darshan-assistance-vipdarshan',
    // Sringeri Sharada Peetham Darshan
    '/darshan/sringeri-sharada-peetham-darshan-assistance': '/darshan/sringeri-sharada-peetham-darshan-assistance-vipdarshan',
    // Virupaksha Temple Darshan
    '/darshan/virupaksha-temple-hampi-darshan-assistance': '/darshan/virupaksha-temple-hampi-darshan-assistance-vipdarshan',
    // Birla Mandir Hyderabad Darshan
    '/darshan/birla-mandir-hyderabad-darshan-assistance': '/darshan/birla-mandir-hyderabad-darshan-assistance-vipdarshan',
    // Chamundeshwari Temple Darshan
    '/darshan/chamundeshwari-temple-mysuru-darshan-assistance': '/darshan/chamundeshwari-temple-mysuru-darshan-assistance-vipdarshan',
    // Thillai Nataraja Temple Darshan
    '/darshan/thillai-nataraja-temple-chidambaram-darshan-assistance': '/darshan/thillai-nataraja-temple-chidambaram-darshan-assistance-vipdarshan',
    // Guruvayur Temple Darshan
    '/darshan/guruvayur-temple-darshan-assistance': '/darshan/guruvayur-temple-darshan-assistance-vipdarshan',
    // Palani Murugan Temple Darshan
    '/darshan/palani-murugan-temple-darshan-assistance': '/darshan/palani-murugan-temple-darshan-assistance-vipdarshan',
    // Udupi Sri Krishna Matha Darshan
    '/darshan/udupi-sri-krishna-matha-darshan-assistance': '/darshan/udupi-sri-krishna-matha-darshan-assistance-vipdarshan',
    // Varadharaja Perumal Temple Darshan
    '/darshan/varadharaja-perumal-temple-kanchipuram-darshan-assistance': '/darshan/varadharaja-perumal-temple-kanchipuram-darshan-assistance-vipdarshan',
    // Airavatesvara Temple Darshan
    '/darshan/airavatesvara-temple-darasuram-darshan-assistance': '/darshan/airavatesvara-temple-darasuram-darshan-assistance-vipdarshan',
    // Parasnath Digambar Jain Temple Darshan
    '/darshan/parasnath-digambar-jain-temple-kolkata-darshan-assistance': '/darshan/parasnath-digambar-jain-temple-kolkata-darshan-assistance-vipdarshan',
    // ISKCON Mayapur Darshan
    '/darshan/iskcon-mayapur-darshan-assistance': '/darshan/iskcon-mayapur-darshan-assistance-vipdarshan',
    // Palitana Jain Tirth Temple Darshan
    '/darshan/palitana-jain-tirth-shatrunjaya-darshan-assistance': '/darshan/palitana-jain-tirth-shatrunjaya-darshan-assistance-vipdarshan',
    // Tara Temple, Tarapith Darshan
    '/darshan/tara-temple-tarapith-darshan-assistance': '/darshan/tara-temple-tarapith-darshan-assistance-vipdarshan',
    // Kanyakumari Bhagavathy Amman Temple Darshan
    '/darshan/kanyakumari-bhagavathy-amman-temple-darshan-assistance': '/darshan/kanyakumari-bhagavathy-amman-temple-darshan-assistance-vipdarshan',
    // Laxminarayan Temple (Birla Mandir) Darshan
    '/darshan/laxminarayan-temple-birla-mandir-delhi-darshan-assistance': '/darshan/laxminarayan-temple-birla-mandir-delhi-darshan-assistance-vipdarshan',
    // Ramanathaswamy Temple Darshan
    '/darshan/ramanathaswamy-temple-rameswaram-darshan-assistance': '/darshan/ramanathaswamy-temple-rameswaram-darshan-assistance-vipdarshan',
    // Vindhyachal Temple (Maa Vindhyavasini) Darshan
    '/darshan/vindhyachal-vindhyavasini-temple-darshan-assistance': '/darshan/vindhyachal-vindhyavasini-temple-darshan-assistance-vipdarshan',
    // Ranganathaswamy Temple Darshan
    '/darshan/ranganathaswamy-temple-srirangam-darshan-assistance': '/darshan/ranganathaswamy-temple-srirangam-darshan-assistance-vipdarshan',
    // Belur Math Darshan
    '/darshan/belur-math-howrah-darshan-assistance': '/darshan/belur-math-howrah-darshan-assistance-vipdarshan',
    // Mehandipur Balaji Temple Darshan
    '/darshan/mehandipur-balaji-temple-darshan-assistance': '/darshan/mehandipur-balaji-temple-darshan-assistance-vipdarshan',
    // Madan Mohan Temple Darshan
    '/darshan/madan-mohan-temple-vrindavan-darshan-assistance': '/darshan/madan-mohan-temple-vrindavan-darshan-assistance-vipdarshan',
    // Shri Radha Rani Temple Darshan
    '/darshan/radha-rani-temple-barsana-darshan-assistance': '/darshan/radha-rani-temple-barsana-darshan-assistance-vipdarshan',
    // Gokul (Chaurasi Khamba) Temple Darshan
    '/darshan/gokul-chaurasi-khamba-temple-darshan-assistance': '/darshan/gokul-chaurasi-khamba-temple-darshan-assistance-vipdarshan',
    // Nand Bhavan Temple Darshan
    '/darshan/nand-bhavan-temple-nandgaon-darshan-assistance': '/darshan/nand-bhavan-temple-nandgaon-darshan-assistance-vipdarshan',
    // Prem Mandir Darshan
    '/darshan/prem-mandir-vrindavan-darshan-assistance': '/darshan/prem-mandir-vrindavan-darshan-assistance-vipdarshan',
    // Radha Raman Temple Darshan
    '/darshan/radha-raman-temple-vrindavan-darshan-assistance': '/darshan/radha-raman-temple-vrindavan-darshan-assistance-vipdarshan',
    // Govind Dev Ji Temple Darshan
    '/darshan/govind-dev-ji-temple-jaipur-darshan-assistance': '/darshan/govind-dev-ji-temple-jaipur-darshan-assistance-vipdarshan',
    // Annavaram Sri Satyanarayana Swamy Temple Darshan
    '/darshan/annavaram-satyanarayana-swamy-temple-darshan-assistance': '/darshan/annavaram-satyanarayana-swamy-temple-darshan-assistance-vipdarshan',
    // Swarnakarshana Bairavar Temple Darshan
    '/darshan/swarnakarshana-bairavar-temple-kelambakkam-darshan-assistance': '/darshan/swarnakarshana-bairavar-temple-kelambakkam-darshan-assistance-vipdarshan',
    // Kanak Bhawan Darshan
    '/darshan/kanak-bhawan-ayodhya-darshan-assistance': '/darshan/kanak-bhawan-ayodhya-darshan-assistance-vipdarshan',
    // Nageshwarnath Temple Ayodhya Darshan
    '/darshan/nageshwarnath-temple-ayodhya-darshan-assistance': '/darshan/nageshwarnath-temple-ayodhya-darshan-assistance-vipdarshan',
    // Guptar Ghat Ayodhya Darshan
    '/darshan/guptar-ghat-ayodhya-darshan-assistance': '/darshan/guptar-ghat-ayodhya-darshan-assistance-vipdarshan',
    // Hanuman Garhi Temple Darshan
    '/darshan/hanuman-garhi-temple-ayodhya-darshan-assistance': '/darshan/hanuman-garhi-temple-ayodhya-darshan-assistance-vipdarshan',
    // Ram Mandir Bhubaneswar Darshan
    '/darshan/ram-mandir-bhubaneswar-darshan-assistance': '/darshan/ram-mandir-bhubaneswar-darshan-assistance-vipdarshan',
    // Pashupatinath Temple
    '/darshan/pashupatinath-temple-kathmandu-darshan-assistance': '/darshan/pashupatinath-temple-kathmandu-darshan-assistance-vipdarshan',
    // Muktinath Temple Darshan
    '/darshan/muktinath-temple-mustang-darshan-assistance': '/darshan/muktinath-temple-mustang-darshan-assistance-vipdarshan',
    // Manakamana Temple Darshan
    '/darshan/manakamana-temple-gorkha-darshan-assistance': '/darshan/manakamana-temple-gorkha-darshan-assistance-vipdarshan',
    // Mata Janaki Temple Darshan
    '/darshan/janaki-mandir-janakpur-darshan-assistance': '/darshan/janaki-mandir-janakpur-darshan-assistance-vipdarshan',
    // Raghunath Temple Darshan
    '/darshan/raghunath-temple-jammu-darshan-assistance': '/darshan/raghunath-temple-jammu-darshan-assistance-vipdarshan',
    // Kalaram Temple Darshan
    '/darshan/kalaram-temple-panchavati-nashik-darshan-assistance': '/darshan/kalaram-temple-panchavati-nashik-darshan-assistance-vipdarshan',
    // Penchalakona Lakshmi Narasimha Swamy Temple Darshan
    '/darshan/penchalakona-lakshmi-narasimha-swamy-temple-darshan-assistance': '/darshan/penchalakona-lakshmi-narasimha-swamy-temple-darshan-assistance-vipdarshan',
    // Sri Malyadri Lakshmi Narasimha Swamy Temple Darshan
    '/darshan/malyadri-lakshmi-narasimha-swamy-temple-malakonda-darshan-assistance': '/darshan/malyadri-lakshmi-narasimha-swamy-temple-malakonda-darshan-assistance-vipdarshan',
    // Sri Varasiddhi Vinayaka Swamy Temple Darshan
    '/darshan/varasiddhi-vinayaka-swamy-temple-kanipakam-darshan-assistance': '/darshan/varasiddhi-vinayaka-swamy-temple-kanipakam-darshan-assistance-vipdarshan',
    // Tripura Sundari Temple (Matabari) Darshan
    '/darshan/tripura-sundari-temple-matabari-udaipur-darshan-assistance': '/darshan/tripura-sundari-temple-matabari-udaipur-darshan-assistance-vipdarshan',
    // Kalkaji Mandir Darshan
    '/darshan/kalkaji-mandir-new-delhi-darshan-assistance': '/darshan/kalkaji-mandir-new-delhi-darshan-assistance-vipdarshan',
    // Shri Kshetra Dharmasthala Darshan
    '/darshan/shri-kshetra-dharmasthala-darshan-assistance': '/darshan/shri-kshetra-dharmasthala-darshan-assistance-vipdarshan',
    // Kotilingala Temple Darshan
    '/darshan/kotilingala-temple-jagtial-darshan-assistance': '/darshan/kotilingala-temple-jagtial-darshan-assistance-vipdarshan',
    // Sri Punyalingeswara Swamy Kshetram Darshan
    '/darshan/punyalingeswara-swamy-kshetram-choutuppal-darshan-assistance': '/darshan/punyalingeswara-swamy-kshetram-choutuppal-darshan-assistance-vipdarshan',
    // Sri Trikoteswara Swamy Temple Darshan
    '/darshan/trikoteswara-swamy-temple-kotappakonda-darshan-assistance': '/darshan/trikoteswara-swamy-temple-kotappakonda-darshan-assistance-vipdarshan',
    // Jhandewalan Temple Darshan
    '/darshan/jhandewalan-temple-new-delhi-darshan-assistance': '/darshan/jhandewalan-temple-new-delhi-darshan-assistance-vipdarshan',
    // Amaralingeswara Swamy Temple Darshan
    '/darshan/amaralingeswara-swamy-temple-amaravati-darshan-assistance': '/darshan/amaralingeswara-swamy-temple-amaravati-darshan-assistance-vipdarshan',
    // Sri Panakala Lakshmi Narasimha Swamy Temple Darshan
    '/darshan/panakala-lakshmi-narasimha-swamy-temple-mangalagiri-darshan-assistance': '/darshan/panakala-lakshmi-narasimha-swamy-temple-mangalagiri-darshan-assistance-vipdarshan',
    // Ekambareswarar Temple Darshan
    '/darshan/ekambareswarar-temple-kanchipuram-darshan-assistance': '/darshan/ekambareswarar-temple-kanchipuram-darshan-assistance-vipdarshan',
    // Linga Bhairavi Temple Darshan
    '/darshan/linga-bhairavi-temple-coimbatore-darshan-assistance': '/darshan/linga-bhairavi-temple-coimbatore-darshan-assistance-vipdarshan',
    // Neelkanth Mahadev Temple Darshan
    '/darshan/neelkanth-mahadev-temple-rishikesh-darshan-assistance': '/darshan/neelkanth-mahadev-temple-rishikesh-darshan-assistance-vipdarshan',
    // Shri Sammed Shikharji Darshan
    '/darshan/sammed-shikharji-giridih-darshan-assistance': '/darshan/sammed-shikharji-giridih-darshan-assistance-vipdarshan',
    // Jal Mandir, Pawapuri Darshan
    '/darshan/jal-mandir-pawapuri-darshan-assistance': '/darshan/jal-mandir-pawapuri-darshan-assistance-vipdarshan',
    // Gomateshwara Temple (Shravanabelagola) Darshan
    '/darshan/gomateshwara-temple-shravanabelagola-darshan-assistance': '/darshan/gomateshwara-temple-shravanabelagola-darshan-assistance-vipdarshan',
    // Shri Digambar Jain Lal Mandir Darshan
    '/darshan/shri-digambar-jain-lal-mandir-chandni-chowk-darshan-assistance': '/darshan/shri-digambar-jain-lal-mandir-chandni-chowk-darshan-assistance-vipdarshan',
    // Ranakpur Jain Temple Darshan
    '/darshan/ranakpur-jain-temple-pali-darshan-assistance': '/darshan/ranakpur-jain-temple-pali-darshan-assistance-vipdarshan',
    // Soniji Ki Nasiyan Darshan
    '/darshan/soniji-ki-nasiyan-ajmer-darshan-assistance': '/darshan/soniji-ki-nasiyan-ajmer-darshan-assistance-vipdarshan',
    // Sanghiji Jain Temple Darshan
    '/darshan/sanghiji-jain-temple-sanganer-darshan-assistance': '/darshan/sanghiji-jain-temple-sanganer-darshan-assistance-vipdarshan',
    // Lodhurva Jain Temple Darshan
    '/darshan/lodhurva-jain-temple-jaisalmer-darshan-assistance': '/darshan/lodhurva-jain-temple-jaisalmer-darshan-assistance-vipdarshan',
    // Girnar Jain Temples Darshan
    '/darshan/girnar-jain-temples-junagadh-darshan-assistance': '/darshan/girnar-jain-temples-junagadh-darshan-assistance-vipdarshan',
    // Hatheesing Jain Temple Darshan
    '/darshan/hatheesing-jain-temple-ahmedabad-darshan-assistance': '/darshan/hatheesing-jain-temple-ahmedabad-darshan-assistance-vipdarshan',
    // Jakhoo Temple Darshan
    '/darshan/jakhoo-temple-shimla-darshan-assistance': '/darshan/jakhoo-temple-shimla-darshan-assistance-vipdarshan',
    // Kulpakji Jain Temple Darshan
    '/darshan/kulpakji-jain-temple-kolanupaka-darshan-assistance': '/darshan/kulpakji-jain-temple-kolanupaka-darshan-assistance-vipdarshan',
    // Shri Mata Sheetla Devi Mandir Darshan
    '/darshan/sheetla-mata-mandir-gurugram-darshan-assistance': '/darshan/sheetla-mata-mandir-gurugram-darshan-assistance-vipdarshan',
};
