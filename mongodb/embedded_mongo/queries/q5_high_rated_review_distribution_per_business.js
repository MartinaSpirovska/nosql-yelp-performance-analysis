db.business_embedded.aggregate([
    { $unwind: "$recent_reviews" },
    { $match: { "recent_reviews.stars": { $gte: 4 } } },
    {
        $group: {
            _id: "$business_id",
            high_rating_reviews: { $sum: 1 }
        }
    }
]);