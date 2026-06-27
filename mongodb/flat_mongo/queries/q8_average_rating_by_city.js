db.business.aggregate([
    {
        $group: {
            _id: "$city",
            average_stars: {
                $avg: "$stars"
            },
            business_count: {
                $sum: 1
            }
        }
    },
    {
        $match: {
            business_count: {
                $gte: 50
            }
        }
    },
    {
        $project: {
            _id: 0,
            city: "$_id",
            average_stars: {
                $round: ["$average_stars", 2]
            },
            business_count: 1
        }
    },
    {
        $sort: {
            average_stars: -1
        }
    }
]);