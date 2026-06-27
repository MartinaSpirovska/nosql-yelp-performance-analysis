db.business_embedded.aggregate([
    { $unwind: "$recent_reviews" },
    { $match: { city: "Philadelphia" } },
    {
        $group: {
            _id: "$city",
            total_reviews: { $sum: 1 }
        }
    }
]);