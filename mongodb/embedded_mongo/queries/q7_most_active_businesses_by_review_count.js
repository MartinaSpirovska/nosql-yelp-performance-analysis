db.business_embedded.aggregate([
    { $unwind: "$recent_reviews" },
    { $match: { city: { $ne: null } } },
    {
        $group: {
            _id: "$business_id",
            city: { $first: "$city" },
            count: { $sum: 1 }
        }
    }
]);