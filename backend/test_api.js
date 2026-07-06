const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

async function run() {
  try {
    const res = await fetch("http://localhost:5001/api/aarti");
    const json = await res.json();
    console.log("Local API status:", res.status);
    console.log("Total local aartis:", json.data ? json.data.length : "none");
    if (json.data && json.data.length > 0) {
      const first = json.data[0];
      console.log(`First Aarti id: ${first._id}, title: ${first.title.english}`);
      
      // Test PUT on this ID
      console.log("Testing PUT on this ID...");
      const putRes = await fetch(`http://localhost:5001/api/aarti/${first._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...first,
          title: {
            english: first.title.english + " (Test)",
            hindi: first.title.hindi
          }
        })
      });
      const putJson = await putRes.json();
      console.log("PUT response status:", putRes.status);
      console.log("PUT response body:", putJson);
    }
  } catch (err) {
    console.error("Error connecting to local API:", err.message);
  }
}

run();
