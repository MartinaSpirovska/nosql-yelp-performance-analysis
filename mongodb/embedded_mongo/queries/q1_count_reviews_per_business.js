db.business_embedded.aggregate([
    { $unwind: "$recent_reviews" },
    { $match: { "recent_reviews.stars": { $gte: 1 } } },
    {
        $group: {
            _id: "$business_id",
            review_count: { $sum: 1 }
        }
    }
]);