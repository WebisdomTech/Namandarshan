const http = require('https');

function checkUrl(url) {
    return new Promise((resolve) => {
        http.get(url, (res) => {
            resolve({
                url,
                status: res.statusCode,
                location: res.headers.location
            });
        }).on('error', (e) => {
            resolve({ url, error: e.message });
        });
    });
}

async function main() {
    const urls = [
        "https://namandarshan.com/chadhava/yadadri-nitya-kainkaryam--archana-seva-chadhava",
        "https://namandarshan.com/chadhava/yadadri-nitya-kainkaryam-archana-seva-chadhava",
        "https://namandarshan.com/darshan/pura-ulun-danu-bratan--the-floating-temple-of-bali-vipdarshan",
        "https://namandarshan.com/darshan/pura-ulun-danu-bratan-the-floating-temple-of-bali-vipdarshan"
    ];
    for (const url of urls) {
        const res = await checkUrl(url);
        console.log(res);
    }
}
main();
