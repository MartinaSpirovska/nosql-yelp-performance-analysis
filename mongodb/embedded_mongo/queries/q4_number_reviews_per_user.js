db.business_embedded.aggregate([
    { $unwind: "$recent_reviews" },
    { $match: { "recent_reviews.user_id": { $exists: true } } },
    {
        $group: {
            _id: "$recent_reviews.user_id",
            reviews_written: { $sum: 1 }
        }
    }
]);