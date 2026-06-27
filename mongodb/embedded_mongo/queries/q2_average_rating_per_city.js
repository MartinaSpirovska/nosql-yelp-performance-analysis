db.business_embedded.aggregate([
    { $unwind: "$recent_reviews" },
    { $match: { "recent_reviews.stars": { $gte: 3 } } },
    {
        $group: {
            _id: "$business_id",
            avg_rating: { $avg: "$recent_reviews.stars" }
        }
    }
]);