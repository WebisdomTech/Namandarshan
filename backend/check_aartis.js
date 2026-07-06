const mongoose = require("mongoose");
const uri = "mongodb+srv://shubhamkumar1997_db_user:ZJfVRUykQIr1vT3j@cluster0.hjsyblv.mongodb.net/temples?appName=Cluster0";

async function run() {
  try {
    await mongoose.connect(uri);
    console.log("Connected to MongoDB");
    const db = mongoose.connection.db;
    const aartis = await db.collection("aartis").find({}).toArray();
    console.log("Total aartis in DB:", aartis.length);
    if (aartis.length > 0) {
      console.log("Sample Aarti:", JSON.stringify(aartis[0], null, 2));
      console.log("Aarti IDs & Slugs:");
      aartis.forEach(a => {
        console.log(`- ID: ${a._id}, Slug: ${a.slug}`);
      });
    }
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await mongoose.disconnect();
  }
}

run();
