db.business_embedded.aggregate([
    { $unwind: "$recent_reviews" },
    { $match: { "recent_reviews.text": /good|great|best|amazing/i } },
    {
        $group: {
            _id: "$business_id",
            positive_reviews: { $sum: 1 }
        }
    }
]);