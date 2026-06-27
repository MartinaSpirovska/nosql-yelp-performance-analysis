db.business_embedded.aggregate([
    { $unwind: "$recent_reviews" },

    {
        $match: {
            "recent_reviews.stars": { $gte: 2 },
            "recent_reviews.text": /good|great|best/i
        }
    },

    {
        $addFields: {
            year: {
                $year: {
                    $dateFromString: {
                        dateString: "$recent_reviews.date"
                    }
                }
            }
        }
    },

    {
        $group: {
            _id: {
                business: "$business_id",
                year: "$year"
            },
            avg_rating: { $avg: "$recent_reviews.stars" },
            count: { $sum: 1 }
        }
    }
]);