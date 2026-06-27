db.business_embedded.aggregate([
    { $unwind: "$recent_reviews" },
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
    { $match: { year: { $gte: 2010 } } },
    {
        $group: {
            _id: "$year",
            total_reviews: { $sum: 1 }
        }
    }
]);