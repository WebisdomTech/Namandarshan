// Authoritative mapping from official normal Darshan paths to their canonical VIP Darshan paths.
// Source of truth: Database API (69 active Darshan records).
// Used by middleware.ts for 1-hop 301 redirects directly to the canonical 200 VIP URLs.

export const DARSHAN_REDIRECTS: Record<string, string> = {
    // Vontimitta Kodandarama Swamy Temple
    '/darshan/vontimitta-kodandarama-swamy-temple': '/darshan/vontimitta-kodandarama-swamy-temple-vipdarshan',
    // Sabarimala Sastha Temple , Pathanamthitta
    '/darshan/sabarimala-sastha-temple-pathanamthitta': '/darshan/sabarimala-sastha-temple-pathanamthitta-vipdarshan',
    // Ayodhya Ram Mandir
    '/darshan/ram-mandir-darshan': '/darshan/ram-mandir-darshan-vipdarshan',
    // Dwarkadhish Darshan
    '/darshan/dwarkadhish-darshan': '/darshan/dwarkadhish-darshan-vipdarshan',
    // Kedarnath Dham
    '/darshan/kedarnath-dham': '/darshan/kedarnath-dham-vipdarshan',
    // Shri Mata Vaishno Devi
    '/darshan/mata-vaishno-devi': '/darshan/mata-vaishno-devi-vipdarshan',
    // Sri Durga Malleswara Swamy Varla Devasthanam
    '/darshan/sri-durga-malleswara-swamy-varla-devasthanam': '/darshan/sri-durga-malleswara-swamy-varla-devasthanam-vipdarshan',
    // Bhimashankar Temple
    '/darshan/bhimashankar-temple': '/darshan/bhimashankar-temple-vipdarshan',
    // Somnath Temple
    '/darshan/somnath-jyotirlinga-darshan': '/darshan/somnath-jyotirlinga-darshan-vipdarshan',
    // Dakshineswar Kali Temple
    '/darshan/dakshineswar-kali-temple-darshan': '/darshan/dakshineswar-kali-temple-darshan-vipdarshan',
    // Shri Siddhivinayak Ganapati Temple
    '/darshan/shri-siddhivinayak-ganapati-temple': '/darshan/shri-siddhivinayak-ganapati-temple-vipdarshan',
    // Baidyanath Dham Temple
    '/darshan/baidyanath-dham-temple-darshan': '/darshan/baidyanath-dham-temple-darshan-vipdarshan',
    // Omkareshwar Jyotirlinga
    '/darshan/omkareshwar-jyotirlinga-darshan': '/darshan/omkareshwar-jyotirlinga-darshan-vipdarshan',
    // Kalighat Kali Temple Darshan
    '/darshan/kalighat-kali-temple-darshan': '/darshan/kalighat-kali-temple-darshan-vipdarshan',
    // Jagannath Puri Temple
    '/darshan/jagannath-puri-temple-darshan': '/darshan/jagannath-puri-temple-darshan-vipdarshan',
    // Badrinath Temple
    '/darshan/badrinath-temple-darshan': '/darshan/badrinath-temple-darshan-vipdarshan',
    // Meenakshi Amman Darshan
    '/darshan/meenakshi-amman-darshan': '/darshan/meenakshi-amman-darshan-vipdarshan',
    // Golden Temple Amritsar
    '/darshan/golden-temple-amritsar': '/darshan/golden-temple-amritsar-vipdarshan',
    // Padmanabhaswamy Temple
    '/darshan/padmanabhaswamy-temple': '/darshan/padmanabhaswamy-temple-vipdarshan',
    // Swaminarayan Akshardham
    '/darshan/swaminarayan-akshardham': '/darshan/swaminarayan-akshardham-vipdarshan',
    // Shirdi Sai Baba Temple
    '/darshan/shirdi-sai-baba-temple': '/darshan/shirdi-sai-baba-temple-vipdarshan',
    // Adiyogi Shiva Temple
    '/darshan/adiyogi-shiva-temple': '/darshan/adiyogi-shiva-temple-vipdarshan',
    // Gangotri Temple
    '/darshan/gangotri-temple': '/darshan/gangotri-temple-vipdarshan',
    // Yamunotri Temple
    '/darshan/yamunotri-temple': '/darshan/yamunotri-temple-vipdarshan',
    // Lingaraj Temple
    '/darshan/lingaraj-temple': '/darshan/lingaraj-temple-vipdarshan',
    // Kamakhya Temple
    '/darshan/kamakhya-temple': '/darshan/kamakhya-temple-vipdarshan',
    // Trimbakeshwar Jyotirlinga
    '/darshan/trimbakeshwar-jyotirlinga': '/darshan/trimbakeshwar-jyotirlinga-vipdarshan',
    // Shri Naina Devi Temple
    '/darshan/shri-naina-devi-temple': '/darshan/shri-naina-devi-temple-vipdarshan',
    // Yaganti Uma Maheswara Temple
    '/darshan/yaganti-uma-maheswara-temple': '/darshan/yaganti-uma-maheswara-temple-vipdarshan',
    // Khatu Shyam Ji Temple
    '/darshan/khatu-shyam-ji-temple': '/darshan/khatu-shyam-ji-temple-vipdarshan',
    // Gnana Saraswathi Temple
    '/darshan/gnana-saraswathi-temple': '/darshan/gnana-saraswathi-temple-vipdarshan',
    // Belur Chennakesava Temple
    '/darshan/belur-chennakesava-temple': '/darshan/belur-chennakesava-temple-vipdarshan',
    // Mahanandi Temple
    '/darshan/mahanandi-temple': '/darshan/mahanandi-temple-vipdarshan',
    // Srikalahasti Temple
    '/darshan/srikalahasti-temple': '/darshan/srikalahasti-temple-vipdarshan',
    // Tambdi Surla Mahadev Temple
    '/darshan/tambdi-surla-mahadev-temple': '/darshan/tambdi-surla-mahadev-temple-vipdarshan',
    // Salasar Dham Mandir
    '/darshan/salasar-dham-mandir': '/darshan/salasar-dham-mandir-vipdarshan',
    // ISKCON Temple Bangalore
    '/darshan/iskcon-temple-bangalore': '/darshan/iskcon-temple-bangalore-vipdarshan',
    // Nageshwar Jyotirlinga
    '/darshan/nageshwar-jyotirlinga-temple': '/darshan/nageshwar-jyotirlinga-temple-vipdarshan',
    // Sri Sita Ramachandraswamy Temple
    '/darshan/sri-sita-ramachandraswamy-temple': '/darshan/sri-sita-ramachandraswamy-temple-vipdarshan',
    // Jwala Ji Temple
    '/darshan/jwala-ji-temple': '/darshan/jwala-ji-temple-vipdarshan',
    // Alampur Jogulamba Temple
    '/darshan/alampur-jogulamba-temple': '/darshan/alampur-jogulamba-temple-vipdarshan',
    // Simhachalam Temple
    '/darshan/simhachalam-temple': '/darshan/simhachalam-temple-vipdarshan',
    // Sri Lakshmi Narasimha Swamy Devasthanam
    '/darshan/sri-lakshmi-narasimha-swamy-devasthanam': '/darshan/sri-lakshmi-narasimha-swamy-devasthanam-vipdarshan',
    // Sri Potuluri Veera Brahmendra Swamy Matam
    '/darshan/sri-potuluri-veera-brahmendra-swamy-matam': '/darshan/sri-potuluri-veera-brahmendra-swamy-matam-vipdarshan',
    // Male Mahadeshwara Hills
    '/darshan/male-mahadeshwara-hills': '/darshan/male-mahadeshwara-hills-vipdarshan',
    // Kashi Vishwanath
    '/darshan/kashi-vishwanath-temple': '/darshan/kashi-vishwanath-temple-vipdarshan',
    // Tirupati Balaji Temple
    '/darshan/tirupati-balaji-temple': '/darshan/tirupati-balaji-temple-vipdarshan',
    // Shri Banke Bihari
    '/darshan/banke-bihari-temple-vrindavan': '/darshan/banke-bihari-temple-vrindavan-vipdarshan',
    // Mahakaleshwar
    '/darshan/mahakaleshwar-jyotirlinga-ujjain': '/darshan/mahakaleshwar-jyotirlinga-ujjain-vipdarshan',
    // Shri Krishna Haveli, Dubai
    '/darshan/shri-krishna-haveli': '/darshan/shri-krishna-haveli-vipdarshan',
    // Trinetra Ganesha Temple
    '/darshan/trinetra-ganesha-temple': '/darshan/trinetra-ganesha-temple-vipdarshan',
    // Shiva and Krishna Temple,  Dubai
    '/darshan/shiva-and-krishna-temple-bur-dubai': '/darshan/shiva-and-krishna-temple-bur-dubai-vipdarshan',
    // BAPS Hindu Mandir, Abu Dhabi
    '/darshan/baps-hindu-mandir-abu-dhabi': '/darshan/baps-hindu-mandir-abu-dhabi-vipdarshan',
    // Borobudur Temple
    '/darshan/awakening-at-borobudur-temple': '/darshan/awakening-at-borobudur-temple-vipdarshan',
    // Prambanan Temple
    '/darshan/prambanan-temple': '/darshan/prambanan-temple-vipdarshan',
    // Tanah Lot Temple
    '/darshan/tanah-lot-temple': '/darshan/tanah-lot-temple-vipdarshan',
    // Besakih Great Temple
    '/darshan/besakih-great-temple': '/darshan/besakih-great-temple-vipdarshan',
    // Uluwatu Temple Bali
    '/darshan/uluwatu-temple-bali': '/darshan/uluwatu-temple-bali-vipdarshan',
    // Brihadeswara Temple
    '/darshan/brihadeswara-temple': '/darshan/brihadeswara-temple-vipdarshan',
    // Pura Ulun Danu Bratan – The Floating Temple of Bali
    '/darshan/pura-ulun-danu-bratan--the-floating-temple-of-bali': '/darshan/pura-ulun-danu-bratan-the-floating-temple-of-bali-vipdarshan',
    // Pura Ulun Danu Bratan – The Floating Temple of Bali (Single Hyphen Alias)
    '/darshan/pura-ulun-danu-bratan-the-floating-temple-of-bali': '/darshan/pura-ulun-danu-bratan-the-floating-temple-of-bali-vipdarshan',
    // Pura Ulun Danu Bratan – The Floating Temple of Bali (Double Hyphen VIP Alias)
    '/darshan/pura-ulun-danu-bratan--the-floating-temple-of-bali-vipdarshan': '/darshan/pura-ulun-danu-bratan-the-floating-temple-of-bali-vipdarshan',
    // Goa Gajah – The Mystical Elephant Cave of Bali
    '/darshan/goa-gajah--the-mystical-elephant-cave-of-bali': '/darshan/goa-gajah-the-mystical-elephant-cave-of-bali-vipdarshan',
    // Goa Gajah – The Mystical Elephant Cave of Bali (Single Hyphen Alias)
    '/darshan/goa-gajah-the-mystical-elephant-cave-of-bali': '/darshan/goa-gajah-the-mystical-elephant-cave-of-bali-vipdarshan',
    // Goa Gajah – The Mystical Elephant Cave of Bali (Double Hyphen VIP Alias)
    '/darshan/goa-gajah--the-mystical-elephant-cave-of-bali-vipdarshan': '/darshan/goa-gajah-the-mystical-elephant-cave-of-bali-vipdarshan',
    // Shri Shantadurga Temple
    '/darshan/divine-darshan-at-shri-shantadurga-temple': '/darshan/divine-darshan-at-shri-shantadurga-temple-vipdarshan',
    // Sri Peddamma Thalli Temple
    '/darshan/divine-darshan-at-sri-peddamma-thalli-temple': '/darshan/divine-darshan-at-sri-peddamma-thalli-temple-vipdarshan',
    // Chilkur Balaji Temple (Visa Balaji)
    '/darshan/chilkur-balaji-temple-visa-balaji': '/darshan/chilkur-balaji-temple-visa-balaji-vipdarshan',
    // Mansa Devi Temple
    '/darshan/mansa-devi-temple': '/darshan/mansa-devi-temple-vipdarshan',
    // Rangji Temple
    '/darshan/rangji-temple': '/darshan/rangji-temple-vipdarshan',
    // Shahji Temple
    '/darshan/shahji-temple': '/darshan/shahji-temple-vipdarshan',
    // Nathdwara Shrinathji Temple
    '/darshan/divine-darshan-at-nathdwara-shrinathji-temple': '/darshan/divine-darshan-at-nathdwara-shrinathji-temple-vipdarshan',
    // Shree Krishna Janmabhoomi
    '/darshan/divine-darshan-at-shree-krishna-janmabhoomi': '/darshan/divine-darshan-at-shree-krishna-janmabhoomi-vipdarshan',
};
