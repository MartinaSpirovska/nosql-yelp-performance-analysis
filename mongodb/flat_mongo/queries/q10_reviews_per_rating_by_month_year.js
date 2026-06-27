db.review.aggregate([
    {
        $addFields: {
            review_date: {
                $dateFromString: {
                    dateString: "$date"
                }
            }
        }
    },
    {
        $group: {
            _id: {
                year: { $year: "$review_date" },
                month: { $month: "$review_date" },
                stars: "$stars"
            },
            review_count: {
                $sum: 1
            }
        }
    },
    {
        $project: {
            _id: 0,
            year: "$_id.year",
            month: "$_id.month",
            stars: "$_id.stars",
            review_count: 1
        }
    },
    {
        $sort: {
            year: 1,
            month: 1,
            stars: 1
        }
    }
]);