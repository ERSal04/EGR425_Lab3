const functions = require('@google-cloud/functions-framework');
const { Firestore } = require('@google-cloud/firestore');

const gfsCollectionName = process.env.COLLECTION_NAME;
const firestore = new Firestore();

exports.get_latest_datapoint = async (req, res) => {
    // Set CORS headers so the M5/app can call this
    res.set('Access-Control-Allow-Origin', '*');

    try {
        const userId = req.query.userId;
        if (!userId) {
            return res.status(400).send("Missing userId query parameter.");
        }

        // Query the dataPoints sub-collection, ordered by upload time, newest first
        const snapshot = await firestore
            .collection(gfsCollectionName)
            .doc(userId)
            .collection("dataPoints")
            .orderBy("otherDetails.cloudUploadTime", "desc")
            .limit(1)
            .get();

        if (snapshot.empty) {
            return res.status(404).send("No datapoints foud for this user.");
        }

        // Get the first (most recent) document's data
        const latestDoc = snapshot.docs[0].data();

        // Return it as JSON
        res.status(200).json(latestDoc);
    } catch (e) {
        console.error("Error fetching latest datapoint:", e);
        res.status(500).send(`Error: ${e.message}`);
    }
};