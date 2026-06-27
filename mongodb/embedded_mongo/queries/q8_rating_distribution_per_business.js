db.business_embedded.aggregate([
    { $unwind: "$recent_reviews" },
    { $match: { "recent_reviews.stars": { $lte: 5 } } },
    {
        $group: {
            _id: {
                business: "$business_id",
                stars: "$recent_reviews.stars"
            },
            count: { $sum: 1 }
        }
    }
]);